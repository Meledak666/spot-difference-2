// THE ALMOST ATLAS — make.fun entry program (Node 22, standard library only).
// The game lives in game/ as plain static files a desktop browser plays
// offline: eight procedurally painted plates, eighty named differences,
// six modes, synthesized audio, no network requests and no libraries.
// This program copies game/ and screenshots/ beside it into the output
// directory and writes dossier.json there with the vendored make.fun
// library, which is the summary the judge reads.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play:   node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty: dossier text, at most four screenshots
// of at most 256 KiB each, and the game tree's file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('THE ALMOST ATLAS dossier written: ' + dossier.length + ' bytes to ' + join(outDir, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused' + (err.limit ? ' (' + err.limit + ')' : '') + ': ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
