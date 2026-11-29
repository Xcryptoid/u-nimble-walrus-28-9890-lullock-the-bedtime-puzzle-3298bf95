// Lullock breathing cue — the short close of the session. Three slow
// breaths: in for four seconds, out for six. A soft circle grows as you
// breathe in and shrinks as you breathe out, with the words to follow.
// Nothing here counts or scores anything; it only paces the wind-down.
import { CONFIG } from './config.js';

export function createBreath() {
  let elapsed = 0;
  let finished = false;

  // One full breath is in-seconds plus out-seconds; three breaths close it.
  function totalSeconds() {
    return (
      CONFIG.breath.breaths * (CONFIG.breath.inSeconds + CONFIG.breath.outSeconds)
    );
  }

  function update(dt) {
    if (finished) return true;
    elapsed += dt;
    if (elapsed >= totalSeconds()) {
      elapsed = totalSeconds();
      finished = true;
      return true;
    }
    return false;
  }

  // Which breath we are on (0-based), and whether this half is an inhale.
  function currentBreath() {
    const perBreath = CONFIG.breath.inSeconds + CONFIG.breath.outSeconds;
    const index = Math.min(
      CONFIG.breath.breaths - 1,
      Math.floor(elapsed / perBreath),
    );
    const within = elapsed - index * perBreath;
    return { index, inhaling: within < CONFIG.breath.inSeconds, within };
  }

  // The circle's size, 0 (smallest) to 1 (fullest), easing gently so the
  // growth never jumps.
  function circleAmount() {
    const { inhaling, within } = currentBreath();
    const span = inhaling ? CONFIG.breath.inSeconds : CONFIG.breath.outSeconds;
    const raw = Math.min(1, within / span);
    const eased = raw * raw * (3 - 2 * raw);
    return inhaling ? eased : 1 - eased;
  }

  function setElapsed(seconds) {
    elapsed = Math.min(seconds, totalSeconds());
    finished = elapsed >= totalSeconds();
  }

  return {
    get elapsed() {
      return elapsed;
    },
    get finished() {
      return finished;
    },
    update,
    currentBreath,
    circleAmount,
    setElapsed,
  };
}

// Draw the breathing circle and its words over the dimmed night. The dial
// has faded by now; the circle sits where it was, so the eye stays put.
export function drawBreath(ctx, breath) {
  const cx = CONFIG.dial.centerX;
  const cy = CONFIG.dial.centerY;
  const amount = breath.circleAmount();
  const radius =
    CONFIG.breath.circleMinRadius +
    (CONFIG.breath.circleMaxRadius - CONFIG.breath.circleMinRadius) * amount;
  const { index, inhaling } = breath.currentBreath();

  ctx.save();
  // A faint halo first, then the breathing circle itself.
  ctx.fillStyle = 'rgba(242, 227, 179, 0.05)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 236, 208, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(246, 236, 208, 0.12)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // The words, large enough to read at a glance when the picture shrinks.
  ctx.fillStyle = '#f6ecd0';
  ctx.textAlign = 'center';
  ctx.font = '300 44px Georgia, serif';
  ctx.fillText(inhaling ? 'breathe in' : 'breathe out', cx, cy + 16);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = 'rgba(207, 212, 234, 0.85)';
  ctx.fillText(
    `breath ${index + 1} of ${CONFIG.breath.breaths}`,
    cx,
    cy + 210,
  );
  ctx.restore();
}

// The good-night line once the breaths are done.
export function drawGoodNight(ctx) {
  const cx = CONFIG.dial.centerX;
  const cy = CONFIG.dial.centerY;
  ctx.save();
  ctx.fillStyle = '#f6ecd0';
  ctx.textAlign = 'center';
  ctx.font = '300 52px Georgia, serif';
  ctx.fillText('Good night.', cx, cy - 8);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = 'rgba(207, 212, 234, 0.85)';
  ctx.fillText('press R to begin again', cx, cy + 44);
  // A small resting moon where the dial was, so the last screen is a picture.
  ctx.fillStyle = '#f6ecd0';
  ctx.beginPath();
  ctx.arc(cx, cy + 130, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(13, 17, 38, 0.85)';
  ctx.beginPath();
  ctx.arc(cx + 8, cy + 124, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
