// Prepares the exported web app for the free hosting: one pack for the first screens, a service worker and a patient start.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const TYPES = { '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };
const here = import.meta.dirname;
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');

export function prepare(dist) {
  const all = fs.readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => '/' + path.relative(dist, path.join(f.parentPath, f.name)).split(path.sep).join('/'));
  const file = path.join(dist, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const tag = /<script src="([^"]+)" defer><\/script>/g;
  const scripts = [...html.matchAll(tag)].map((m) => m[1]);
  if (!scripts.length) throw new Error('index.html içinde uygulama dosyası bulunamadı');
  const size = (f) => fs.statSync(path.join(dist, f)).size;
  // Order matters: a file can be used as soon as it has arrived.
  const rank = (f) => (scripts.includes(f) ? scripts.indexOf(f) : f.endsWith('.ttf') ? 10 : f.endsWith('.js') ? 11 : 12);
  const files = all.filter((f) => (
    f.endsWith('.js') || /google-fonts.*\.ttf$|MaterialCommunityIcons.*\.ttf$/.test(f) || (/^\/assets\/assets\/(teachers|classroom|site)\//.test(f) && size(f) < 120_000 && !/-en\./.test(f)) || f === '/icon-192.png' || f === '/favicon.ico' || f === '/manifest.json'
  )).sort((a, b) => rank(a) - rank(b));
  const head = Buffer.from(JSON.stringify(files.map((f) => [f, TYPES[path.extname(f)], size(f)])));
  const body = Buffer.concat([Buffer.from(String(head.length).padStart(8, '0')), head, ...files.map((f) => fs.readFileSync(path.join(dist, f)))]);
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 12);
  // The host compresses fonts on the way; the name only serves that.
  const pack = `/start-${hash}.ttf`;
  fs.writeFileSync(path.join(dist, pack), body);
  fs.writeFileSync(path.join(dist, 'sw.js'), read('sw.js').replace('__PACK__', pack).replace('__FILES__', JSON.stringify(files)).replace('__BUILD__', `${Date.now()}`));
  let first = true;
  fs.writeFileSync(file, html.replace(tag, () => {
    const out = first ? `<script>${read('start.js').replace('__SCRIPTS__', JSON.stringify(scripts))}</script>` : '';
    first = false;
    return out;
  }));
  console.log(`Paket: ${files.length} dosya, ${(body.length / 1e6).toFixed(1)} MB`);
}
if (process.argv[1] === import.meta.filename) prepare(process.argv[2]);
