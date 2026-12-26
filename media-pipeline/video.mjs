// node video.mjs [--topic id,id] [--lang tr,en] [--shard i/n] [--out folder] [--seconds n]   Renders narrated lesson videos to assets/videos.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { VOICES } from './cast.mjs';
import { ROOT, WORK, browser, bundlePage, loadApp, openPage } from './lib.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const PY = process.env.TTS_PYTHON || 'python3';
const FPS = 20, GAP = 0.22, PAUSE = 0.7, RATE = 44100;

const { topics, units, getSubject, getTeacher } = await loadApp('src/content/index.ts', arg('shard', '0').replace('/', '_'));
const { speakable, sentences } = await loadApp('src/domain/speech.ts', arg('shard', '0').replace('/', '_'));
const langs = arg('lang', 'tr,en').split(',');
const [si, sn] = arg('shard', '0/1').split('/').map(Number);
const only = arg('topic')?.split(',');
const jobs = topics.filter((t) => !only || only.includes(t.id)).flatMap((t) => langs.map((lang) => ({ t, lang }))).filter((_, i) => i % sn === si);

const pcm = (file) => { const b = fs.readFileSync(file); return new Int16Array(b.buffer, b.byteOffset + 44, (b.length - 44) >> 1); };
const js = await bundlePage('video-page.jsx');
const b = await browser();
const page = await openPage(b, js, 1280, 720);
const files = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); fs.createReadStream(path.join(ROOT, path.normalize(decodeURI(q.url)))).on('error', () => { r.statusCode = 404; r.end(); }).pipe(r); }).listen(0);
await new Promise((r) => files.once('listening', r));
const PORT = files.address().port;
const url = (f) => `http://localhost:${PORT}/${f}`;
/** The frames that teacher.mjs left in .work. */
const framesOf = (id, clip) => { const d = path.join(WORK, `${id}-${clip}`); if (!fs.existsSync(d)) throw new Error(`Run teacher.mjs first: ${d}`); return fs.readdirSync(d).sort().map((f) => url(`media-pipeline/.work/${id}-${clip}/${f}`)); };
const outDir = arg('out', path.join(ROOT, 'assets/videos'));
fs.mkdirSync(outDir, { recursive: true });

for (const { t, lang } of jobs) {
  const t0 = Date.now();
  const id = `${t.id}.${lang}`;
  const teacher = getSubject(t.subjectId).teacherId;
  const name = getTeacher(teacher).name;
  const unit = units.find((u) => u.id === t.unitId).title[lang];
  const tr = lang === 'tr';
  const raw = [
    { kind: 'intro', title: '', visual: { kind: 'title', text: t.title, sub: t.goal }, say: tr ? `Merhaba, ben ${name}. Bugünkü konumuz: ${t.title.tr}.` : `Hello, I am ${name}. Today's topic is ${t.title.en}.` },
    ...t.scenes.map((x) => ({ kind: 'scene', title: x.title[lang], visual: x.visual, say: x.say[lang] })),
    { kind: 'intro', title: '', visual: { kind: 'title', text: { tr: 'Sıra sende!', en: 'Your turn!' }, sub: { tr: 'Mini testi çöz, takıldığın yeri bana sor.', en: 'Take the quiz and ask me if you get stuck.' } }, say: tr ? 'Şimdi sıra sende! Mini testi çöz, takıldığın yeri bana sor.' : 'Now it is your turn! Take the quiz and ask me if you get stuck.' },
  ];
  const [voice, speed] = VOICES[teacher];
  const list = raw.flatMap((sc, i) => sentences(sc.say).map((text, k) => ({ i, text, out: path.join(WORK, `${id}-${i}-${k}.wav`) })));
  const jf = path.join(WORK, `${id}.json`);
  fs.writeFileSync(jf, JSON.stringify(list.map((x) => ({ ...x, text: speakable(x.text, lang), voice, lang, speed }))));
  const r = spawnSync(PY, [path.join(path.dirname(new URL(import.meta.url).pathname).replace(/%20/g, ' '), 'tts.py'), jf], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr);

  let at = 0.5;
  const clips = [];
  const scenes = raw.map((sc, i) => {
    const start = i === 0 ? 0 : at;
    if (i > 0) at += 0.35;
    const lines = list.filter((x) => x.i === i).map((x) => {
      const p = pcm(x.out);
      const l = { text: x.text, start: at, end: at + p.length / RATE };
      clips.push({ p, at });
      at = l.end + GAP;
      return l;
    });
    at += PAUSE - GAP;
    return { ...sc, start, end: at, lines };
  });
  const total = Math.min(at + 0.4, Number(arg('seconds', 1e9)));
  scenes[scenes.length - 1].end = total;
  const mixBuf = new Int16Array(Math.ceil((at + 1) * RATE));
  for (const c of clips) mixBuf.set(c.p, Math.round(c.at * RATE));
  const wav = path.join(WORK, `${id}.pcm`);
  fs.writeFileSync(wav, Buffer.from(mixBuf.buffer));
  const frames = Math.floor(total * FPS);
  const hop = RATE / FPS;
  const env = Array.from({ length: frames }, (_, f) => {
    let s = 0;
    for (let k = Math.floor(f * hop); k < (f + 1) * hop && k < mixBuf.length; k++) s += mixBuf[k] ** 2;
    return Math.min(1, Math.sqrt(s / hop) / 5200);
  });
  // Gestures follow the voice: one stretch of speech per scene, unless the pause inside is long.
  const speech = [];
  for (const l of scenes.flatMap((x) => x.lines)) { const p = speech[speech.length - 1]; if (p && l.start - p[1] < 0.5) p[1] = l.end; else speech.push([l.start, l.end]); }
  await page.evaluate((who, u, s) => window.cast(who, u, s), teacher, { idle: framesOf(teacher, 'idle'), talk: framesOf(teacher, 'talk'), point: framesOf(teacher, 'point') }, url('media-pipeline/.work/shadow.png'));
  await page.evaluate((d) => { window.DATA = d; }, { speech, room: url(`assets/classroom/${teacher}.jpg`), id, lang, teacher, unit, title: t.title[lang], scenes, total, env, fps: FPS });
  const out = path.join(outDir, `${t.id}.${lang}.mp4`);
  const ff = spawn(ffmpeg, ['-y', '-nostats', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', `${FPS}`, '-i', '-', '-f', 's16le', '-ar', `${RATE}`, '-ac', '1', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '27', '-pix_fmt', 'yuv420p', '-threads', '2', '-g', '100', '-c:a', 'aac', '-b:a', '56k', '-af', 'loudnorm=I=-17:TP=-2', '-ar', '44100', '-movflags', '+faststart', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < frames; f++) {
    await page.evaluate((n) => window.renderAt(n), f);
    const shot = await page.screenshot({ type: 'jpeg', quality: 88, optimizeForSpeed: true });
    if (!ff.stdin.write(shot)) await new Promise((r2) => ff.stdin.once('drain', r2));
  }
  ff.stdin.end();
  await new Promise((r2, rej) => ff.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : r2())));
  for (const x of [...list.map((l) => l.out), jf, wav]) fs.rmSync(x, { force: true });
  console.log(`${id}  ${total.toFixed(1)}s  ${(fs.statSync(out).size / 1e6).toFixed(2)}MB  in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
// Chrome can linger on close(); everything is flushed by now, so end it and exit.
b.process()?.kill('SIGKILL');
process.exit(0);
