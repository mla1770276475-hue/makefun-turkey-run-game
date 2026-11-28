// Gobble Dash hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// and writes dossier.json there with the vendored make.fun library.
// The output directory is /output in the grader; outside it,
// MAKEFUN_OUTPUT_DIR stands in for /output.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Best-effort mode normalization: in the grader the output directory itself
// is not owned by the running user, so chmod can fail with EPERM; never let
// a permission tweak crash the hand-in.
function tryChmod(path: string, mode: number): void {
  try {
    chmodSync(path, mode);
  } catch {
    // Keep the existing mode; copied files stay world-readable (0444/0555).
  }
}

function normalizeModes(dir: string): void {
  tryChmod(dir, 0o755);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      tryChmod(path, 0o755);
      normalizeModes(path);
    } else if (entry.isFile()) {
      tryChmod(path, 0o644);
    }
  }
}

mkdirSync(outputDir, { recursive: true });
// Note: never chmod outputDir itself — in the grader it is writable by the
// running user but owned by someone else, so chmod there throws EPERM.

const gameSrc = join(repoDir, 'game');
if (!existsSync(gameSrc) || !statSync(gameSrc).isDirectory()) {
  throw new Error('game/ directory is missing beside main.ts');
}
cpSync(gameSrc, join(outputDir, 'game'), { recursive: true });

const shotsSrc = join(repoDir, 'screenshots');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(shotsSrc)) {
  // Screenshots ship as base64 text files (".jpg.b64"); decode them back to images.
  for (const name of readdirSync(shotsSrc)) {
    if (name.endsWith('.b64')) {
      writeFileSync(
        join(outputDir, 'screenshots', name.slice(0, -4)),
        Buffer.from(readFileSync(join(shotsSrc, name), 'utf8').trim(), 'base64'),
      );
    } else {
      cpSync(join(shotsSrc, name), join(outputDir, 'screenshots', name));
    }
  }
}

normalizeModes(join(outputDir, 'game'));
normalizeModes(join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
tryChmod(join(outputDir, 'dossier.json'), 0o644);

console.log(`Gobble Dash handed in to ${outputDir}`);
