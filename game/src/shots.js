// Lullock screenshot presets — ?shot= puts the session at one moment of
// its arc, so the pictures the maker takes show the wind-down as it goes:
// the bright opening, the turning middle, the deep night near the settle,
// and the closing breathing cue. Outside screenshots the game starts fresh.
import { CONFIG } from './config.js';

const PRESETS = {
  // The bright opening: the crescent far from the star, night barely begun.
  start: { alignment: 0.0, phase: 'play' },
  // Mid-turn: the crescent a good way round, the sky already softening.
  turn: { alignment: 0.45, phase: 'play' },
  // Deep night: the crescent almost on the star, the sky at its darkest.
  dim: { alignment: 0.9, phase: 'play' },
  // The breathing cue, two seconds into the first inhale.
  breath: { alignment: 1.0, phase: 'breathing', breathElapsed: 2 },
};

export function applyShotPreset(game, dial, breath, params) {
  const shot = params.get('shot');
  if (!shot || !(shot in PRESETS)) return;
  const preset = PRESETS[shot];
  // The dial angle that gives this alignment: the target minus the gap.
  const gapDegrees = (1 - preset.alignment) * 180;
  dial.setState(CONFIG.dial.targetAngle + gapDegrees, false);
  game.progress = preset.alignment;
  if (preset.phase === 'breathing') {
    game.phase = 'breathing';
    game.progress = 1;
    breath.setElapsed(preset.breathElapsed || 0);
  }
}
