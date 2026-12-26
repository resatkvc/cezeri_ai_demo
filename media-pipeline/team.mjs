// node team.mjs: assets/classroom/team.jpg, the four teachers together in the classroom (run classroom.mjs and teacher.mjs first)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, WORK, browser } from './lib.mjs';

const url = (f, type) => `data:image/${type};base64,${fs.readFileSync(f).toString('base64')}`;
/** [teacher, centre, height in proportion to the picture]; the ones in front come last. */
const CAST = [['damla', 0.17, 0.74], ['divit', 0.83, 0.8], ['echo', 0.61, 0.76], ['mizan', 0.385, 0.84]];
const W = 1600, H = 1000;
const b = await browser();
const p = await b.newPage();
await p.setViewport({ width: 200, height: 200 });
const people = CAST.map(([id, x, h]) => ({ src: url(path.join(WORK, `${id}-half.png`), 'png'), x, h }));
const out = await p.evaluate(async (room, people, W, H) => {
  const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); const g = c.getContext('2d');
  const r = await load(room);
  // The room out of focus, as behind a group photo.
  g.filter = 'blur(5px) saturate(0.9) brightness(1.08)'; g.drawImage(r, -60, -40, W * 1.075, H * 1.08); g.filter = 'none';
  const soft = g.createLinearGradient(0, 0, 0, H); soft.addColorStop(0, 'rgba(6,33,59,0.0)'); soft.addColorStop(1, 'rgba(6,33,59,0.25)'); g.fillStyle = soft; g.fillRect(0, 0, W, H);
  for (const q of people) {
    const i = await load(q.src);
    const m = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); m.drawImage(i, 0, 0);
    const d = m.getImageData(0, 0, i.width, i.height).data; let top = i.height, l = i.width, rr = 0;
    for (let y = 0; y < i.height; y += 2) for (let x = 0; x < i.width; x += 2) if (d[(y * i.width + x) * 4 + 3] > 128) { top = Math.min(top, y); l = Math.min(l, x); rr = Math.max(rr, x); }
    const s = (H * q.h) / (i.height - top);
    g.save(); g.shadowColor = 'rgba(6,24,44,0.45)'; g.shadowBlur = 46; g.shadowOffsetX = 10; g.shadowOffsetY = 12;
    g.drawImage(i, W * q.x - ((l + rr) / 2) * s, H - H * q.h - top * s + 2, i.width * s, i.height * s); g.restore();
  }
  return c.toDataURL('image/jpeg', 0.86);
}, url(path.join(ROOT, 'assets/classroom/mizan.jpg'), 'jpeg'), people, W, H);
fs.writeFileSync(path.join(ROOT, 'assets/classroom/team.jpg'), Buffer.from(out.split(',')[1], 'base64'));
await b.close(); console.log('team.jpg', fs.statSync(path.join(ROOT, 'assets/classroom/team.jpg')).size); process.exit(0);
