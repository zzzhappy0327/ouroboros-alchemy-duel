// main.ts — hand-in program for "Ouroboros Alchemy Duel" (衔尾炼金 · 元素合成对决).
//
// Run by the bounty's scorer under Node 22 (standard library only). It assembles the entry
// into the output directory: the static game under game/, the maker's screenshots under
// screenshots/, and dossier.json — the canonical summary the judge reads — produced by the
// kit library's buildDossier so the bytes match what the gate rebuilds.
//
// The output directory is MAKEFUN_OUTPUT_DIR when set, else /output (the grader's mount).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: the dossier text budget, at most four screenshots of
// at most 256 KiB each, and the game tree limits (file count, total bytes, path length).
const caps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });

const gameSource = join(entryDir, 'game');
if (!existsSync(join(gameSource, 'index.html'))) {
  throw new Error('main.ts: game/index.html is missing — nothing to hand in');
}
cpSync(gameSource, join(outputDir, 'game'), { recursive: true });

const shotsSource = join(entryDir, 'screenshots');
if (existsSync(shotsSource)) {
  cpSync(shotsSource, join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`main.ts: handed in game/ + screenshots/ and wrote dossier.json (${dossier.byteLength} bytes) to ${outputDir}`);
