// node voices.mjs [--jobs n]: records everything the teachers always say (src/services/ai/script.ts) and lists it in src/services/voices/clips.ts
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { HERE, ROOT, WORK, loadApp } from './lib.mjs';
import { VOICES } from './cast.mjs';

const PY = process.env.TTS_PYTHON || 'python3';
const jobs = Number(process.argv[process.argv.indexOf('--jobs') + 1]) || 3;
const { recordable } = await loadApp('src/services/ai/script.ts');
const { speakable, sentences } = await loadApp('src/domain/speech.ts');
const { voiceKey } = await loadApp('src/domain/voiceKey.ts');
const out = path.join(ROOT, 'assets/voice'); fs.mkdirSync(out, { recursive: true });
const tmp = path.join(WORK, 'voice'); fs.mkdirSync(tmp, { recursive: true });

const want = new Map();
for (const { teacher, say } of recordable()) for (const lang of ['tr', 'en']) for (const part of sentences(say[lang])) {
  const text = speakable(part, lang);
  if (/[\p{L}\d]/u.test(text)) want.set(voiceKey(teacher, lang, text), { teacher, lang, text });
}
for (const f of fs.readdirSync(out)) if (!want.has(path.basename(f, '.m4a'))) fs.rmSync(path.join(out, f));
const todo = [...want].filter(([k]) => !fs.existsSync(path.join(out, `${k}.m4a`)));
console.log(want.size, 'sentences,', todo.length, 'to record');

await Promise.all(Array.from({ length: jobs }, (_, j) => new Promise((ok, no) => {
  const list = todo.filter((_, i) => i % jobs === j).map(([k, x]) => ({ text: x.text, lang: x.lang, voice: VOICES[x.teacher][0], speed: VOICES[x.teacher][1], out: path.join(tmp, `${k}.wav`) })).filter((x) => !fs.existsSync(x.out));
  if (!list.length) return ok();
  const f = path.join(tmp, `list${j}.json`); fs.writeFileSync(f, JSON.stringify(list));
  spawn(PY, [path.join(HERE, 'tts.py'), f], { stdio: ['ignore', 'inherit', 'ignore'] }).on('close', (c) => (c ? no(new Error(`tts ${c}`)) : ok()));
})));
for (const [k] of todo) {
  execFileSync(ffmpeg, ['-loglevel', 'error', '-y', '-i', path.join(tmp, `${k}.wav`), '-ac', '1', '-ar', '24000', '-c:a', 'aac', '-b:a', '32k', '-map_metadata', '-1', path.join(out, `${k}.m4a`)]);
}
const ms = (k) => { const w = path.join(tmp, `${k}.wav`); if (fs.existsSync(w)) return Math.round(((fs.statSync(w).size - 44) / 2 / 44100) * 1000); const t = execFileSync(ffmpeg, ['-i', path.join(out, `${k}.m4a`), '-f', 's16le', '-ar', '8000', '-loglevel', 'error', '-'], { maxBuffer: 1e8 }); return Math.round(t.length / 16); };
const rows = [...want.keys()].sort().map((k) => `  ${JSON.stringify(k)}: [require('../../../assets/voice/${k}.m4a'), ${ms(k)}],`);
fs.mkdirSync(path.join(ROOT, 'src/services/voices'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src/services/voices/clips.ts'), `/* Written by media-pipeline/voices.mjs. Recorded sentences by voiceKey, with their length in milliseconds. */\nexport const CLIPS: Record<string, [file: number, ms: number]> = {\n${rows.join('\n')}\n};\n`);
console.log('clips.ts', rows.length, 'sentences');
