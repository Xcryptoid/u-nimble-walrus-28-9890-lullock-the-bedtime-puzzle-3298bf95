// Lullock sky — the night the puzzle turns under. A gradient sky that
// deepens as the session dims, stars that fade in with the dark, and soft
// hills along the bottom. Nothing here moves fast: stars twinkle over
// seconds, and the hills never move at all.
import { CONFIG } from './config.js';

// A tiny seeded random generator, so the star field is the same every load
// and every screenshot of the same session looks the same.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function mixChannel(start, end, t) {
  return Math.round(start + (end - start) * t);
}

function skyColor(dim, top) {
  const from = top ? CONFIG.dim.skyTopStart : CONFIG.dim.skyBottomStart;
  const to = top ? CONFIG.dim.skyTopEnd : CONFIG.dim.skyBottomEnd;
  return `rgb(${mixChannel(from[0], to[0], dim)}, ${mixChannel(
    from[1],
    to[1],
    dim,
  )}, ${mixChannel(from[2], to[2], dim)})`;
}

export function createSky(seed = 7) {
  const random = seededRandom(seed);
  const stars = [];
  for (let i = 0; i < CONFIG.stars.count; i++) {
    stars.push({
      x: random() * CONFIG.width,
      y: random() * CONFIG.height * 0.62,
      radius: 0.6 + random() * 1.5,
      phase: random() * Math.PI * 2,
      warm: random() > 0.75,
    });
  }
  return { stars };
}

// Draw the sky, the stars and the hills for the current dim level. Time is
// in seconds and only drives the slow twinkle.
export function drawSky(ctx, sky, dim, timeSeconds) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  gradient.addColorStop(0, skyColor(dim, true));
  gradient.addColorStop(1, skyColor(dim, false));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Stars: each one breathes slowly, and the whole field brightens as the
  // sky darkens, so the end of the session is starlit, not empty.
  const starAlpha =
    CONFIG.dim.starAlphaStart +
    (CONFIG.dim.starAlphaEnd - CONFIG.dim.starAlphaStart) * dim;
  for (const star of sky.stars) {
    const twinkle =
      0.65 + 0.35 * Math.sin((timeSeconds / CONFIG.stars.twinkleSeconds) * Math.PI * 2 + star.phase);
    ctx.fillStyle = star.warm
      ? `rgba(242, 227, 179, ${starAlpha * twinkle})`
      : `rgba(226, 232, 250, ${starAlpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two soft hill ridges along the bottom, darkening with the night.
  const lightness =
    CONFIG.dim.hillLightnessStart +
    (CONFIG.dim.hillLightnessEnd - CONFIG.dim.hillLightnessStart) * dim;
  const hillTop = Math.round(38 * lightness);
  const hillBottom = Math.round(22 * lightness);
  ctx.fillStyle = `rgb(${hillTop}, ${hillTop + 4}, ${hillTop + 18})`;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.height);
  ctx.lineTo(0, 622);
  ctx.bezierCurveTo(320, 585, 620, 640, 900, 610);
  ctx.bezierCurveTo(1080, 592, 1180, 620, 1280, 606);
  ctx.lineTo(1280, CONFIG.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgb(${hillBottom}, ${hillBottom + 3}, ${hillBottom + 12})`;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.height);
  ctx.lineTo(0, 668);
  ctx.bezierCurveTo(300, 640, 700, 682, 1000, 656);
  ctx.bezierCurveTo(1140, 644, 1220, 662, 1280, 652);
  ctx.lineTo(1280, CONFIG.height);
  ctx.closePath();
  ctx.fill();
}
