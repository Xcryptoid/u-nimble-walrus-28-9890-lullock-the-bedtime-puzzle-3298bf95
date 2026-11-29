// Lullock dial — the one slow rotating puzzle. The player turns a ring by
// dragging it or with the arrow keys; the ring carries a crescent pointer
// that must rest on a fixed star. The dial turns gently (capped speed,
// inertia with soft damping) and settles only when it is close to the star
// and nearly still, so the player has to slow down and let it arrive.
import { CONFIG } from './config.js';

const TAU = Math.PI * 2;

function wrapDegrees(angle) {
  let wrapped = angle % 360;
  if (wrapped > 180) wrapped -= 360;
  if (wrapped < -180) wrapped += 360;
  return wrapped;
}

export function createDial() {
  const dial = CONFIG.dial;
  // Start far from the star, so the opening screenshot shows a dial with
  // turning still to do.
  let angle = dial.targetAngle + 118;
  let velocity = 0;
  let stillSeconds = 0;
  let settled = false;
  // While the player drags, the pointer sets the angle directly and the
  // physics must not add its own rotation on top, or the dial runs ahead
  // of the hand and overshoots the star. The drag stores a small release
  // velocity instead, so letting go gives a short gentle glide.
  let dragging = false;
  let lastDragVelocity = 0;

  function angleDifference() {
    return wrapDegrees(dial.targetAngle - angle);
  }

  // How close the crescent is to the star, 0 (opposite) to 1 (on it).
  function alignment() {
    return Math.max(0, 1 - Math.abs(angleDifference()) / 180);
  }

  function turn(deltaDegrees) {
    if (settled) return;
    angle = wrapDegrees(angle + deltaDegrees);
  }

  // Pointer drags turn the dial by the pointer's angle around the centre.
  // The dial follows the hand exactly while dragged; the release keeps a
  // small part of the drag's speed as a gentle glide.
  function dragTo(pointerAngleDegrees, previousPointerAngleDegrees) {
    if (settled) return;
    const delta = wrapDegrees(pointerAngleDegrees - previousPointerAngleDegrees);
    dragging = true;
    lastDragVelocity = Math.max(
      -dial.maxSpeedDegreesPerSecond,
      Math.min(dial.maxSpeedDegreesPerSecond, delta * 60),
    );
    turn(delta);
  }

  // Letting go ends the drag with a short glide, never a fling: the
  // release keeps a fifth of the drag's speed, capped so the dial can only
  // drift a few degrees past where the hand left it.
  function release() {
    dragging = false;
    velocity = Math.max(-8, Math.min(8, lastDragVelocity * 0.2));
    lastDragVelocity = 0;
  }

  // Advance the physics by dt seconds: keys nudge, inertia glides and
  // damps, speed is capped, and stillness near the star counts up. While
  // dragged, the pointer owns the angle and the physics stays out of it.
  function update(dt, keysHeld) {
    if (settled) return false;
    if (!dragging) {
      if (keysHeld.left) velocity -= dial.keySpeedDegreesPerSecond * 2 * dt;
      if (keysHeld.right) velocity += dial.keySpeedDegreesPerSecond * 2 * dt;
      const max = dial.maxSpeedDegreesPerSecond;
      if (velocity > max) velocity = max;
      if (velocity < -max) velocity = -max;
      angle = wrapDegrees(angle + velocity * dt);
      velocity *= Math.pow(dial.dampingPerSecond, dt);
      if (Math.abs(velocity) < 0.05) velocity = 0;
    }
    const close = Math.abs(angleDifference()) <= dial.settleDegrees;
    const still = Math.abs(velocity) <= dial.settleStillDegreesPerSecond;
    if (close && still) {
      stillSeconds += dt;
      if (stillSeconds >= dial.settleHoldSeconds) {
        settled = true;
        return true;
      }
    } else {
      stillSeconds = 0;
    }
    return false;
  }

  function reset() {
    angle = dial.targetAngle + 118;
    velocity = 0;
    stillSeconds = 0;
    settled = false;
    dragging = false;
    lastDragVelocity = 0;
  }

  function setState(nextAngle, nextSettled) {
    angle = wrapDegrees(nextAngle);
    velocity = 0;
    stillSeconds = 0;
    settled = nextSettled;
    dragging = false;
    lastDragVelocity = 0;
  }

  return {
    get angle() {
      return angle;
    },
    get settled() {
      return settled;
    },
    alignment,
    angleDifference,
    dragTo,
    release,
    update,
    reset,
    setState,
  };
}

// Draw the dial: a soft ring with tick marks, the target star, and the
// crescent pointer. The ring brightens slightly as the crescent nears the
// star, so the player can feel the approach without any number on screen.
export function drawDial(ctx, dialState, dim) {
  const dial = CONFIG.dial;
  const cx = dial.centerX;
  const cy = dial.centerY;
  const close = dialState.alignment();

  ctx.save();
  ctx.translate(cx, cy);

  // The ring itself: two thin circles with a faint fill between them.
  ctx.beginPath();
  ctx.arc(0, 0, dial.outerRadius, 0, TAU);
  ctx.arc(0, 0, dial.innerRadius, 0, TAU, true);
  ctx.fillStyle = `rgba(148, 158, 205, ${0.1 + 0.08 * close})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(214, 220, 245, ${0.35 + 0.25 * close})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, dial.outerRadius, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, dial.innerRadius, 0, TAU);
  ctx.stroke();

  // Twelve tick marks around the ring, one every thirty degrees.
  ctx.strokeStyle = 'rgba(214, 220, 245, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    const r1 = dial.innerRadius + 8;
    const r2 = dial.outerRadius - 8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.stroke();
  }

  // The target star, fixed on the ring: four soft points, pale gold.
  const starAngle = (dial.targetAngle * Math.PI) / 180;
  const starRadius = (dial.outerRadius + dial.innerRadius) / 2;
  const sx = Math.cos(starAngle) * starRadius;
  const sy = Math.sin(starAngle) * starRadius;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(starAngle + Math.PI / 2);
  ctx.fillStyle = '#f2e3b3';
  ctx.shadowColor = '#f2e3b3';
  ctx.shadowBlur = 14 + 18 * close;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.12) * 7, Math.sin(a - 0.12) * 7);
    ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
    ctx.lineTo(Math.cos(a + 0.12) * 7, Math.sin(a + 0.12) * 7);
  }
  ctx.fill();
  ctx.restore();

  // The crescent pointer: a pale moon that rides the ring where the player
  // turned it, glowing a little more as it nears the star.
  const pointerAngle = (dialState.angle * Math.PI) / 180;
  ctx.save();
  ctx.rotate(pointerAngle);
  ctx.translate(starRadius, 0);
  ctx.fillStyle = '#f6ecd0';
  ctx.shadowColor = '#f6ecd0';
  ctx.shadowBlur = 10 + 16 * close;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = `rgba(13, 17, 38, ${0.25 + 0.65 * dim})`;
  ctx.beginPath();
  ctx.arc(9, -6, 22, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}
