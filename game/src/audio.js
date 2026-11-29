// Lullock sound — a soft pad that quiets as the night deepens, and one
// soft chime when the crescent settles. Everything is synthesized with the
// Web Audio API; no sound file is loaded, and nothing plays until the
// player first touches the game (browsers require a gesture for audio).
import { CONFIG } from './config.js';

// A slow, warm pad: three low sine voices through one low-pass filter, so
// the sound feels like a hum heard through a wall, never a sharp tone.
export function createLullSound() {
  let context = null;
  let padGain = null;
  let padFilter = null;
  let started = false;

  function ensureStarted() {
    if (started) return;
    started = true;
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      padFilter = context.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 420;
      padGain = context.createGain();
      padGain.gain.value = 0;
      padFilter.connect(padGain);
      padGain.connect(context.destination);
      for (const frequency of CONFIG.audio.padFrequencies) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        // A slow, barely-there tremble keeps the pad alive without pulsing.
        const tremble = context.createOscillator();
        tremble.type = 'sine';
        tremble.frequency.value = 0.07 + Math.random() * 0.05;
        const trembleGain = context.createGain();
        trembleGain.gain.value = 0.25;
        const voiceGain = context.createGain();
        voiceGain.gain.value = 0.33;
        tremble.connect(trembleGain);
        trembleGain.connect(voiceGain.gain);
        voice.connect(voiceGain);
        voiceGain.connect(padFilter);
        voice.start();
        tremble.start();
      }
    } catch {
      // No audio is fine: the game is a visual wind-down first.
      context = null;
    }
  }

  // The pad's loudness follows the night: full at the bright opening, a
  // whisper by the deep end. Moves are ramped so the volume never jumps.
  function setDim(dim) {
    ensureStarted();
    if (!context || !padGain) return;
    const gain =
      CONFIG.audio.padStartGain +
      (CONFIG.audio.padEndGain - CONFIG.audio.padStartGain) * dim;
    padGain.gain.setTargetAtTime(gain, context.currentTime, 1.5);
  }

  // One soft chime when the crescent settles: two high sines that bloom
  // and fade over four seconds, quiet enough to never startle.
  function playSettleChime() {
    ensureStarted();
    if (!context) return;
    const now = context.currentTime;
    for (const [frequency, delay] of [
      [880.0, 0],
      [1318.5, 0.25],
    ]) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      const voiceGain = context.createGain();
      voiceGain.gain.setValueAtTime(0, now + delay);
      voiceGain.gain.linearRampToValueAtTime(
        CONFIG.audio.chimeGain,
        now + delay + 0.4,
      );
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 4);
      voice.connect(voiceGain);
      voiceGain.connect(context.destination);
      voice.start(now + delay);
      voice.stop(now + delay + 4.2);
    }
  }

  return { ensureStarted, setDim, playSettleChime };
}
