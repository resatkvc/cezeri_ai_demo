// node ocr.mjs: packs the text reader (Tesseract, Apache 2.0) with Turkish and English into one page: assets/ocr/reader.html
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { HERE, ROOT, WORK } from './lib.mjs';

const dir = path.join(WORK, 'tess'); fs.mkdirSync(dir, { recursive: true });
const model = async (l) => {
  const f = path.join(dir, `${l}.traineddata`);
  if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(await (await fetch(`https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/${l}.traineddata`)).arrayBuffer()));
  return gzipSync(fs.readFileSync(f), { level: 9 }).toString('base64');
};
const js = (await build({ entryPoints: [path.join(HERE, 'ocr-page.js')], bundle: true, minify: true, format: 'iife', write: false })).outputFiles[0].text;
const core = fs.readFileSync(path.join(HERE, 'node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js'), 'utf8');
if (/<\/script/i.test(core) || /<\/script/i.test(js)) throw new Error('script end tag inside a script');
const html = `<!doctype html><meta charset="utf-8"><title>reader</title>
<!-- Tesseract OCR and tessdata_fast, Apache License 2.0 -->
<script type="text/plain" id="core">${core}</script>
<script type="text/plain" id="tur">${await model('tur')}</script>
<script type="text/plain" id="eng">${await model('eng')}</script>
<script>${js}</script>`;
const out = path.join(ROOT, 'assets/ocr'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'reader.html'), html);
console.log('reader.html', (html.length / 1e6).toFixed(1), 'MB');

// Sample questions: photographed look for the app, and one clean sheet to print and hold in front of a camera.
const Q = {
  tr: { mizan: ['3/4 + 1/6 işleminin sonucu kaçtır?', 'x + 7 = 15 ise x kaçtır?'], damla: ['Yoğunluk nedir? Bir örnekle açıklayınız.'], divit: ['İsim nedir? Örnek vererek açıklayınız.'], echo: ['Simple present nasıl kurulur?'] },
  en: { mizan: ['What is 3/4 + 1/6?', 'If x + 7 = 15, what is x?'], damla: ['What is density? Give an example.'], divit: ['What is a noun? Give an example.'], echo: ['How do we form the simple present?'] },
};
if (process.argv.includes('--samples')) {
  const { browser } = await import('./lib.mjs');
  const b = await browser(); const p = await b.newPage(); await p.setViewport({ width: 900, height: 560 }); let n = 0;
  for (const [lang, by] of Object.entries(Q)) for (const [who, list] of Object.entries(by)) for (const [i, q] of list.entries()) {
    const turn = [-1.4, 1.1, 0.7, -0.8][n++ % 4];
    await p.setContent(`<body style="margin:0;height:560px;background:#8a6a47;overflow:hidden"><div style="position:absolute;inset:-60px;transform:rotate(${turn}deg);background:linear-gradient(115deg,#fdfaf2,#e9e2d2 60%,#c9bfab)"><div style="position:absolute;left:130px;right:130px;top:180px;font:46px/1.45 'Times New Roman';color:#22262b"><div style="font:600 20px Helvetica;color:#8c8574;margin-bottom:26px;border-bottom:2px solid #cfc6b2;height:14px"></div>${i + 3 + n}. ${q}</div></div>`);
    await p.screenshot({ path: path.join(out, `${lang}-${who}-${i + 1}.jpg`), type: 'jpeg', quality: 72 });
  }
  const box = (q) => `<div style="border:1.5px solid #9aa7b2;border-radius:4mm;padding:9mm 8mm;margin:0 0 7mm;font:21pt/1.4 'Times New Roman'">${q}</div>`;
  await p.setContent(`<body style="margin:0;font-family:Helvetica;color:#111">${Object.entries(Q).map(([l, by]) => `<section style="page-break-after:always;padding:14mm"><h1 style="font-size:17pt;margin:0 0 3mm">${l === 'tr' ? 'Kamera için örnek sorular' : 'Sample questions for the camera'}</h1><p style="font-size:10.5pt;margin:0 0 8mm;color:#445">${l === 'tr' ? 'Yalnızca bir kutuyu, kâğıda dik tutarak ve iyi ışıkta çekin.' : 'Photograph one box only, straight from above and in good light.'}</p>${Object.values(by).flat().map(box).join('')}</section>`).join('')}`);
  await p.pdf({ path: path.join(ROOT, 'docs/kamera-ornek-sorular.pdf'), format: 'A4' });
  await b.close(); console.log(n, 'samples and docs/kamera-ornek-sorular.pdf');
}
