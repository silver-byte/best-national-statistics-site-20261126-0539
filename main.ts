// National Statistics Portal build script.
//
// A Node program (standard library only) that copies app/ and screenshots/
// from beside itself into the output directory given by MAKEFUN_OUTPUT_DIR
// (default /output), then writes output/dossier.json with buildDossier
// imported from ./vendor/makefun-frontend.ts. It is deterministic: the same
// input always writes the same bytes.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-frontend.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const out = resolve(outputDir);

mkdirSync(out, { recursive: true });

cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(out, 'dossier.json'), dossier);

console.log('dossier written to ' + join(out, 'dossier.json'));