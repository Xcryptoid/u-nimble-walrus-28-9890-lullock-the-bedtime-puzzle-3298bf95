// Lullock — the game loop, the input, and the session's shape.
//
// A session has three phases: play (turn the dial), breathing (the closing
// cue), and goodnight. Progress is the best alignment the crescent has
// reached, 0 to 1, and it only ever deepens: the night dims and the pad
// quiets as the crescent nears the star, and neither ever comes back.
import { CONFIG } from './config.js';
import { createLullSound } from './audio.js';
import { createDial, drawDial } from './dial.js';
import { createSky, drawSky } from './sky.js';
import { createBreath, drawBreath, drawGoodNight } from './breath.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);

const sky = createSky(seed);
const dial = createDial();
const sound = createLullSound();
const breath = createBreath();

const game = {
  phase: 'play',
  progress: 0,
  timeSeconds: 0,
};

const keysHeld = { left: false, right: false };

// Dimming follows progress exactly: the closer the crescent has come to
// the star, the deeper the night. Settling takes progress to full night.
function dimLevel() {
  return game.phase === 'play' ? game.progress : 1;
}

function setPhase(next) {
  game.phase = next;
  if (next === 'breathing') {
    game.progress = 1;
    sound.playSettleChime();
  }
  sound.setDim(dimLevel());
}

// The dial's best alignment so far is the session's progress.
function trackProgress() {
  const alignment = dial.alignment();
  if (alignment > game.progress) {
    game.progress = alignment;
    sound.setDim(dimLevel());
  }
}

function restart() {
  dial.reset();
  game.phase = 'play';
  game.progress = 0;
  sound.setDim(0);
}

// --- input: drag the dial, or nudge it with the arrow keys. ---

function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x =
    ((event.clientX - rect.left) / rect.width) * CONFIG.width -
    CONFIG.dial.centerX;
  const y =
    ((event.clientY - rect.top) / rect.height) * CONFIG.height -
    CONFIG.dial.centerY;
  return (Math.atan2(y, x) * 180) / Math.PI;
}

let dragging = false;
let lastPointerAngle = 0;

canvas.addEventListener('pointerdown', (event) => {
  sound.ensureStarted();
  sound.setDim(dimLevel());
  if (game.phase !== 'play') return;
  dragging = true;
  lastPointerAngle = pointerAngle(event);
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragging || game.phase !== 'play') return;
  const next = pointerAngle(event);
  dial.dragTo(next, lastPointerAngle);
  lastPointerAngle = next;
  trackProgress();
});

function endDrag() {
  if (!dragging) return;
  dragging = false;
  // Letting go hands the dial back to its physics with a short gentle
  // glide, so it arrives where the hand left it instead of flinging on.
  dial.release();
}

canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (event) => {
  sound.ensureStarted();
  sound.setDim(dimLevel());
  if (event.key === 'ArrowLeft') {
    keysHeld.left = true;
    event.preventDefault();
  } else if (event.key === 'ArrowRight') {
    keysHeld.right = true;
    event.preventDefault();
  } else if (event.key === 'r' || event.key === 'R') {
    restart();
  }
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft') keysHeld.left = false;
  if (event.key === 'ArrowRight') keysHeld.right = false;
});

// --- the loop: advance, then draw. ---

let lastTimestamp = null;

function frame(timestamp) {
  const dt = lastTimestamp === null ? 0 : Math.min(0.1, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  game.timeSeconds += dt;

  if (game.phase === 'play') {
    const settled = dial.update(dt, keysHeld);
    trackProgress();
    if (settled) setPhase('breathing');
  } else if (game.phase === 'breathing') {
    if (breath.update(dt)) setPhase('goodnight');
  }

  draw();
  requestAnimationFrame(frame);
}

function draw() {
  const dim = dimLevel();
  drawSky(ctx, sky, dim, game.timeSeconds);
  if (game.phase === 'play') {
    drawDial(ctx, dial, dim);
    drawOpeningLine(ctx, dim);
  } else if (game.phase === 'breathing') {
    drawBreath(ctx, breath);
  } else {
    drawGoodNight(ctx);
  }
}

// A single quiet line over the opening sky, naming what to do. It fades as
// the night deepens, so the later screens are uncluttered.
function drawOpeningLine(ctx, dim) {
  ctx.save();
  ctx.fillStyle = `rgba(232, 228, 210, ${Math.max(0, 0.9 - dim * 1.4)})`;
  ctx.textAlign = 'center';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('turn the crescent to the star', CONFIG.width / 2, 92);
  ctx.restore();
}

// Screenshot presets (?shot=start|turn|dim|breath) put the session at one
// moment of its arc, so the pictures show the wind-down as it goes.
applyShotPreset(game, dial, breath, params);

// A small state hook for automated checks: what phase the session is in,
// how dim the night is, and where the crescent sits.
window.__lullock = {
  state() {
    return {
      phase: game.phase,
      progress: Number(game.progress.toFixed(3)),
      dim: Number(dimLevel().toFixed(3)),
      angle: Number(dial.angle.toFixed(2)),
      alignment: Number(dial.alignment().toFixed(3)),
      settled: dial.settled,
    };
  },
};

requestAnimationFrame(frame);
