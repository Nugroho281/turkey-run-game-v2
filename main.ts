// The hand-in program for DINNER BELL DASH. It copies the playable game
// and its screenshots out of this repository and writes the dossier the
// platform's gate compares against its own build. Run it with Node 22 or
// later: `node main.ts`. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output; inside the grader /output is the directory itself.
//
// Standard library only, no network, no installs. The copy is a plain
// recursive copy of regular files, and the dossier is deterministic, so
// two runs write the same bytes.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is the directory this file lives in.
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
// The grader writes to /output; a local run may point elsewhere.
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

// The gate's caps for this bounty: the text budget, four screenshots of at
// most 256 KiB each, and the game tree's file and byte budgets.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function nodeMajor() {
  const match = /^v(\d+)\./.exec(process.version);
  return match ? Number(match[1]) : 0;
}

function clearPrevious(outDir) {
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const target = join(outDir, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
}

function handIn() {
  if (nodeMajor() < 22) {
    throw new Error(`main.ts needs Node 22 or later, found ${process.version}`);
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  clearPrevious(OUTPUT_DIR);
  cpSync(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  console.log(`wrote ${join(OUTPUT_DIR, 'dossier.json')} (${dossier.length} bytes)`);
}

handIn();
