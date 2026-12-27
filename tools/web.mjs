// node tools/web.mjs open|close : publishes the web demo on Expo Hosting, or replaces it with the "closed" page.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { prepare } from './web/prepare.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const LOG = path.join(ROOT, 'release', 'web-yayin.json'); // git-ignored
const run = (args, quiet) => execFileSync('npx', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', quiet ? 'pipe' : 'inherit', 'inherit'], shell: process.platform === 'win32' });
const eas = (args) => run(['--yes', 'eas-cli@28.5.0', ...args], true);

const mode = process.argv[2];
if (!['open', 'close'].includes(mode)) {
  console.log('Kullanım: npm run web:open | npm run web:close');
  process.exit(1);
}
const known = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : { ids: [] };
let folder = 'dist';
if (mode === 'open') {
  run(['expo', 'export', '-p', 'web']);
  prepare(path.join(ROOT, 'dist'));
} else {
  // Every address of the demo has to show the notice, so the page is also the "not found" page.
  folder = 'release/web-closed';
  const page = fs.readFileSync(path.join(ROOT, 'tools/closed/index.html'));
  fs.mkdirSync(path.join(ROOT, folder), { recursive: true });
  for (const f of ['index.html', '404.html', '+not-found.html']) fs.writeFileSync(path.join(ROOT, folder, f), page);
}
const out = JSON.parse(eas(['deploy', '--prod', '--no-source-maps', '--non-interactive', '--json', '--export-dir', folder, ...(known.ids.length ? [] : ['--dev-domain', 'cezeri-ai-demo'])]));
const id = out.identifier ?? out.deployment?.identifier ?? out.id;
const url = out.production?.url ?? out.url;
if (!id || !url) throw new Error(`Beklenmeyen cevap: ${JSON.stringify(out)}`);
// Every deployment also has an address of its own; older ones are removed so nothing stays open by accident.
const left = known.ids.filter((old) => {
  try {
    eas(['deploy:delete', old, '--non-interactive']);
    return false;
  } catch {
    console.log(`Eski sürüm silinemedi: ${old}`);
    return true;
  }
});
fs.mkdirSync(path.dirname(LOG), { recursive: true });
fs.writeFileSync(LOG, JSON.stringify({ mode, url, ids: [...left, id] }, null, 2));
console.log(mode === 'open' ? `\nDemo açık: ${url}` : `\nDemo kapalı. Bağlantı artık "geliştirici ile görüşün" yazıyor: ${url}`);
