import path from 'node:path';
import { ROOT, browser, bundlePage, openPage } from './lib.mjs';
const b = await browser();
const p = await openPage(b, await bundlePage('icons-page.jsx'), 1024, 1024);
const jobs = [['icon.png', true, 7.2, 1024], ['adaptive-icon.png', false, 5.2, 1024], ['splash-icon.png', false, 9, 1024], ['favicon.png', true, 8.6, 96]];
for (const [name, bg, scale, size] of jobs) {
  await p.setViewport({ width: 1024, height: 1024, deviceScaleFactor: size / 1024 });
  await p.evaluate((o) => window.icon(o), { bg, scale });
  await p.screenshot({ path: path.join(ROOT, 'assets', name), omitBackground: !bg });
}
b.process()?.kill('SIGKILL');
process.exit(0);
