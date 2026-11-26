import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

fs.mkdirSync(outDir, { recursive: true });

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(to, { recursive: true });
      copyDir(from, to);
    } else if (entry.isFile()) {
      fs.copyFileSync(from, to);
    }
  }
}

copyDir(path.join(__dirname, 'app'), path.join(outDir, 'app'));
copyDir(path.join(__dirname, 'screenshots'), path.join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 200000,
  screenshots: { max: 8, max_bytes: 8000000 },
  app_max_files: 300,
  app_max_bytes: 10000000,
  app_path_max_bytes: 1000,
});

fs.writeFileSync(path.join(outDir, 'dossier.json'), Buffer.from(dossier));

console.log('Built entry into', outDir);