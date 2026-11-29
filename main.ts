// Lullock's hand-in program (Node 22, standard library only). The game is
// this directory's game/ folder — plain static files a desktop browser
// loads offline (game/index.html and its ES modules, no library and no
// network request) — and screenshots/, four real renders of the game
// running. This program copies both into the output directory and writes
// dossier.json there with the vendored make.fun library, exactly as the
// scorer rebuilds it. Leave vendor/makefun-game.ts untouched: the scorer
// requires the dossier to be byte for byte what its own copy of the library
// writes.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR set:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), {
    recursive: true,
  });
}

// The caps the scorer enforces: at most 4 screenshots, each at most 256 KiB;
// game/ at most 993 files and directories and 48 MiB; the dossier text at
// most 160 KiB. An entry past any of them is refused before it is judged,
// so the dossier is only written inside those limits.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
