# Lullock — a bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Xcryptoid/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Xcryptoid/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is one slow rotating puzzle for the end of the day. Turn the moon
dial — drag it, or use the arrow keys — until the crescent rests on the
star. As the crescent nears the star the night deepens and the soft pad
quiets, and when the crescent settles the session closes on three slow
breaths. No score, no timer, no fail state, no fast action.

## How to open it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. With Node 22 on this machine:

```
node serve.ts
```

then open http://localhost:8080. Sound starts on your first touch; the
pad quiets as the night deepens.

## The session

1. **Turn** — the crescent starts far from the star. Drag the dial or hold
   an arrow key; the dial glides and settles gently, never fast.
2. **Dim** — the sky deepens and the sound quiets as the crescent nears
   the star. The night only ever deepens.
3. **Settle** — hold the crescent on the star, nearly still, and it locks
   with a soft chime.
4. **Breathe** — three slow breaths, in for four seconds and out for six,
   then good night. Press R to begin again.

## Files

- `game/index.html` — the page shell
- `game/style.css` — the page around the canvas
- `game/src/config.js` — every tuning number for the feel
- `game/src/dial.js` — the rotating puzzle and its physics
- `game/src/sky.js` — the night sky, stars and hills
- `game/src/audio.js` — the soft pad and the settle chime (Web Audio, synthesized)
- `game/src/breath.js` — the closing breathing cue
- `game/src/main.js` — the game loop, input and session phases
- `game/src/shots.js` — screenshot presets (`?shot=start|turn|dim|breath`)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` and writes `dossier.json`
- `screenshots/` — four real renders of the game running
