// Stickman Street Soccer — Acc 1 (@trannguyen284) entry for
// best-soccer-game-20261207-1600. Copies game/ and screenshots/ to
// /output and writes /output/dossier.json with buildDossier from
// vendor/makefun-game.ts. Node 22, standard library only, deterministic:
// the same repository always writes the same bytes.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// /output is a mount point owned by root in the judging sandbox: never
// remove, rename or chmod the directory itself (EACCES as uid 65534).
// Only clear the entries inside it; it always starts empty at runtime.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
