// Lullock tuning — every number that shapes how slow, how dim and how
// quiet the session feels lives here, so the feel can be tuned in one place.
//
// The session is one slow rotating puzzle: the dial turns at a gentle pace,
// the night deepens as the crescent nears the star, and the session closes
// on a short breathing cue. Nothing here is a score, a timer or a fail state.
export const CONFIG = {
  // Canvas the game draws in (CSS scales it to the window).
  width: 1280,
  height: 720,

  // The dial: a ring the player turns. Angles in degrees, 0 is east,
  // growing clockwise (canvas y grows downward).
  dial: {
    centerX: 640,
    centerY: 380,
    outerRadius: 235,
    innerRadius: 185,
    // The star the crescent must rest on, fixed for the whole session.
    targetAngle: -38,
    // How close the crescent must be, and how still, before it settles.
    settleDegrees: 5,
    settleStillDegreesPerSecond: 2,
    settleHoldSeconds: 1.2,
    // Gentle by design: the dial never spins fast.
    maxSpeedDegreesPerSecond: 45,
    // Keys nudge the dial this fast; dragging follows the pointer.
    keySpeedDegreesPerSecond: 26,
    // Inertia: velocity keeps this much of itself each second.
    dampingPerSecond: 0.12,
  },

  // Dimming: progress is the best alignment reached so far, 0 to 1, and it
  // only ever deepens — the night never brightens back up.
  dim: {
    // Sky colours, from the brighter opening dusk to the deep end of night.
    skyTopStart: [43, 51, 85],
    skyTopEnd: [10, 13, 32],
    skyBottomStart: [74, 76, 120],
    skyBottomEnd: [16, 20, 46],
    // Stars fade in as the sky darkens; hills darken with it.
    starAlphaStart: 0.35,
    starAlphaEnd: 1.0,
    hillLightnessStart: 1.0,
    hillLightnessEnd: 0.45,
  },

  // Sound: a soft pad that quiets as the night deepens, and one soft chime
  // when the crescent settles. Volumes are gains, 0 to 1.
  audio: {
    padStartGain: 0.16,
    padEndGain: 0.025,
    chimeGain: 0.12,
    padFrequencies: [110.0, 164.81, 220.0],
  },

  // The closing breathing cue: three slow breaths, in for 4 seconds and out
  // for 6, then a good-night line. The circle grows as you breathe in and
  // shrinks as you breathe out.
  breath: {
    breaths: 3,
    inSeconds: 4,
    outSeconds: 6,
    circleMinRadius: 46,
    circleMaxRadius: 150,
  },

  // Stars: how many, and how slowly they twinkle (seconds per twinkle).
  stars: {
    count: 130,
    twinkleSeconds: 3.2,
  },
};
