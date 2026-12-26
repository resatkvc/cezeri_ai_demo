// node teacher.mjs <rocketbox folder> [--quick] [teacher...]: films the four teachers as looping, transparent clips and portraits.
// The folder needs `tex/` (textures as PNG), `anim/` and one folder per avatar, all from github.com/microsoft/Microsoft-Rocketbox (MIT).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { browser, bundlePage, openPage, ROOT, WORK } from './lib.mjs';

const [dir, ...rest] = process.argv.slice(2);
const quick = rest.includes('--quick');
const who = rest.filter((a) => !a.startsWith('--'));
const FPS = 15;
const PORT = 8793;
const CAST = {
  mizan: { avatar: 'Male_Adult_08', tex: 'm014', g: 'm', talk: ['gestic_talk_neutral_01', 1.5, 8], point: ['gestic_presentation_left_01', 1.4, 5] },
  damla: { avatar: 'Female_Adult_05', tex: 'f005', g: 'f', talk: ['gestic_talk_neutral_01', 4.5, 8], point: ['gestic_presentation_left_01', 4, 5] },
  divit: { avatar: 'Business_Male_07', tex: 'm018', g: 'm', talk: ['gestic_talk_neutral_02', 6, 8], point: ['gestic_presentation_left_01', 1.4, 5] },
  echo: { avatar: 'Business_Female_01', tex: 'f014', g: 'f', talk: ['gestic_talk_neutral_02', 5, 8], point: ['gestic_presentation_left_01', 4, 5] },
};
/** The window of the classroom picture that is filmed; the app lays the clips over the same window (src/features/room/stage.ts). */
const CROP = [0, 640, 270, 970];
const SCALE = 1.3;
const STAND = { x: -1.5, z: 0.9, turn: 0.4 };

const calm = { AU_04_BrowLowerer: -0.6, AK_03_BrowInnerUp: 0.35, AU_02_OuterBrowRaiser: 0.3, AU_12_LipCornerPuller: 0.6, AU_06_CheekRaiser: 0.4 };
const glad = { ...calm, AU_12_LipCornerPuller: 0.95, AU_06_CheekRaiser: 0.65 };
/** Portraits for cards: head and shoulders, and down to the hip. */
const PORTRAITS = { bust: [[178, 398, 297, 495], 2.5], half: [[163, 413, 294.5, 607], 2.2] };
const VOWELS = ['AA_VI_10_aa', 'AA_VI_11_E', 'AA_VI_12_I', 'AA_VI_13_O', 'AA_VI_14_U'];
const CONSONANTS = ['AA_VI_01_PP', 'AA_VI_04_DD', 'AA_VI_07_SS', 'AA_VI_08_nn', 'AA_VI_09_RR', 'AA_VI_05_KK'];
const ease = (x) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };

/** Syllables at a teaching pace, with a short breath now and then. Repeatable for every teacher. */
function speech(seconds, seed) {
  let a = seed; const rnd = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  const keys = []; let t = 0.25; let n = 0;
  while (t < seconds - 0.45) {
    keys.push([t, CONSONANTS[Math.floor(rnd() * CONSONANTS.length)], 0.45 + rnd() * 0.25]); t += 0.075 + rnd() * 0.03;
    keys.push([t, VOWELS[Math.floor(rnd() * VOWELS.length)], 0.38 + rnd() * 0.3]); t += 0.1 + rnd() * 0.05;
    if (++n % 9 === 0) t += 0.28;
  }
  return (x) => { const f = {}; for (const [k, name, w] of keys) { const d = Math.abs(x - k) / 0.13; if (d < 1) f[name] = Math.min(0.75, (f[name] ?? 0) + w * (1 - ease(d))); } return f; };
}
const blinkAt = (x, times) => times.reduce((m, t) => Math.max(m, 1 - ease(Math.abs(x - t) / 0.12)), 0);

export function plan(c, id) {
  const seed = { mizan: 11, damla: 23, divit: 37, echo: 41 }[id];
  const base = ([clip, from, len], o = {}) => ({ clip, from, len, blinks: [len * 0.18, len * 0.55, len * 0.86], ...o });
  return {
    idle: base(['idle_breathe_01', 0, 6]),
    talk: base(c.talk, { say: speech(c.talk[2], seed) }),
    point: base(c.point, { say: speech(c.point[2], seed + 5) }),
    listen: base(['gestic_listen_accept_02', 0, 4], { nod: true }),
  };
}
const file = (g, clip) => `anim/${g}_${clip}.max.fbx`;
const EDGE = 0.45; // seconds in which a clip leaves and reaches the common rest pose

export async function film(b, js, id, only) {
  const c = CAST[id]; const url = `http://localhost:${PORT}/`;
  const clips = plan(c, id);
  const p = await openPage(b, js, 400, 400);
  p.on('pageerror', (e) => console.log(id, e.message));
  const load = { rest: url + file(c.g, 'idle_neutral_01') };
  for (const [k, v] of Object.entries(clips)) load[k] = url + file(c.g, v.clip);
  const args = { fbx: `${url}${c.avatar}/${c.avatar}_facial.fbx`, tex: `${url}tex/${c.tex}`, clips: load, stand: STAND, crop: CROP, scale: SCALE };
  const info = await p.evaluate((o) => window.load(o), args);
  const shot = (o) => p.evaluate((x) => window.frame(x), { passes: quick ? 6 : 20, ...o });
  const out = path.join(ROOT, 'assets/teachers'); fs.mkdirSync(out, { recursive: true });
  for (const [name, v] of Object.entries(clips)) {
    if (only && !only.includes(name)) continue;
    const tmp = path.join(WORK, `${id}-${name}`); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
    const n = Math.round(v.len * FPS); const max = info.clips[name];
    for (let i = 0; i < n; i++) {
      const x = i / FPS; const w = ease(Math.min(x, v.len - x) / EDGE);
      const time = (v.from + x) % (max - 0.02);
      const face = { ...calm, AK_09_EyeBlinkLeft: blinkAt(x, v.blinks), AK_10_EyeBlinkRight: blinkAt(x, v.blinks), ...(v.say?.(x) ?? {}) };
      if (v.say) face.AU_12_LipCornerPuller = 0.3;
      fs.writeFileSync(path.join(tmp, `${String(i).padStart(3, '0')}.png`), Buffer.from(await shot({ pose: [['rest', 0, 1 - w], [name, time, w]], face }), 'base64'));
    }
    const f = path.join(out, `${id}-${name}.webp`);
    execFileSync(ffmpeg, ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, '%03d.png'), '-c:v', 'libwebp_anim', '-pix_fmt', 'yuva420p', '-quality', '72', '-compression_level', '4', '-loop', '0', f]);
    console.log(id, name, n, 'frames', Math.round(fs.statSync(f).size / 1024), 'KB');
  }
  if (!only || only.includes('portraits')) {
    const still = (name, png, q = 84) => {
      const f = path.join(WORK, `${name}.png`); fs.writeFileSync(f, Buffer.from(png, 'base64'));
      execFileSync(ffmpeg, ['-loglevel', 'error', '-y', '-i', f, '-c:v', 'libwebp', '-pix_fmt', 'yuva420p', '-quality', String(q), path.join(out, `${name}.webp`)]);
    };
    const rest = { pose: [['rest', 0, 1]], passes: 60 };
    still(`${id}-rest`, await shot({ ...rest, face: calm }));
    if (id === 'mizan') still('shadow', await p.evaluate(() => window.shadow()), 60);
    for (const [name, [crop, scale]] of Object.entries(PORTRAITS)) {
      await p.evaluate((a, k) => window.look(a, k), crop, scale);
      still(`${id}-${name}`, await shot({ ...rest, face: glad }));
    }
  }
  await p.close();
}

const s = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); fs.createReadStream(path.join(dir, path.normalize(decodeURI(q.url)))).on('error', () => { r.statusCode = 404; r.end(); }).pipe(r); }).listen(PORT);
const js = await bundlePage('teacher-page.js'); const b = await browser();
const only = rest.find((a) => a.startsWith('--only='))?.slice(7).split(',');
await Promise.all((who.length ? who : Object.keys(CAST)).map((id) => film(b, js, id, only)));
await b.close(); s.close();
