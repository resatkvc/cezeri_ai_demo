// node classroom.mjs [--quick] [teacher...]: renders the 3D classroom behind the smart board, one per teacher
import fs from 'node:fs';
import path from 'node:path';
import { browser, bundlePage, openPage, ROOT } from './lib.mjs';

const args = process.argv.slice(2);
const quick = args.includes('--quick');
const who = args.filter((a) => !a.startsWith('--'));
const out = path.join(ROOT, 'assets/classroom');
fs.mkdirSync(out, { recursive: true });
const js = await bundlePage('classroom-page.js');
const b = await browser();
for (const t of who.length ? who : ['mizan', 'damla', 'divit', 'echo']) {
  const p = await openPage(b, js, 1600, 1000);
  p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
  await p.evaluate((x, n) => window.renderRoom(x, 1600, 1000, n), t, quick ? 40 : 320);
  await p.screenshot({ path: path.join(out, `${t}.jpg`), type: 'jpeg', quality: 86 });
  await p.close();
  console.log(t, Math.round(fs.statSync(path.join(out, `${t}.jpg`)).size / 1024), 'KB');
}
await b.close();
