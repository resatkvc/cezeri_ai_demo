import { gunzipSync } from 'fflate';

/** Reads printed text from a photo inside a hidden web page. Nothing leaves the device. */
const decode = (base64) => { const s = atob(base64); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
const bytes = (id) => decode(document.getElementById(id).textContent.trim());
const reply = (m) => { const s = JSON.stringify(m); if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s); else window.parent.postMessage(s, '*'); };

const WORKER = `let api, M, now;
onmessage = async ({ data: m }) => {
  try {
    if (!M) { M = await TesseractCore({ print() {}, printErr() {} }); }
    for (const [l, d] of m.models) M.FS.writeFile('./' + l + '.traineddata', d);
    if (now !== m.lang) { if (api) api.End(); api = new M.TessBaseAPI(); if (api.Init(null, m.lang, 1) !== 0) throw new Error('init'); now = m.lang; }
    api.SetVariable('tessedit_pageseg_mode', '6'); api.SetVariable('user_defined_dpi', '300'); api.SetVariable('preserve_interword_spaces', '1');
    M.FS.writeFile('/input', m.image); if (api.SetImageFile(0) === 1) throw new Error('image');
    api.Recognize(null);
    postMessage({ id: m.id, text: api.GetUTF8Text(), sure: api.MeanTextConf() });
  } catch (e) { postMessage({ id: m.id, error: String(e && e.message || e) }); }
};`;
let worker; const sent = new Set();
/** The same photo is read in up to three language settings; it is prepared once. */
let last = { key: '', png: null };

/** Brings the photo to a readable size and turns it into clean black on white, even under a shadow. */
async function prepare(src, max = 1700, lo = 0.62, band = 0.26) {
  const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('image')); img.src = src; });
  const k = Math.min(max / Math.max(img.width, img.height), 3); const w = Math.round(img.width * k); const h = Math.round(img.height * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h); const p = d.data; const n = w * h; const grey = new Float32Array(n);
  for (let i = 0; i < n; i++) grey[i] = 0.3 * p[i * 4] + 0.59 * p[i * 4 + 1] + 0.11 * p[i * 4 + 2];
  const W = w + 1; const sum = new Float64Array(W * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += grey[y * w + x]; sum[(y + 1) * W + x + 1] = sum[y * W + x + 1] + row; } }
  const r = Math.round(Math.max(w, h) / 28);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - r); const x1 = Math.min(w, x + r + 1); const y0 = Math.max(0, y - r); const y1 = Math.min(h, y + r + 1);
    const mean = (sum[y1 * W + x1] - sum[y0 * W + x1] - sum[y1 * W + x0] + sum[y0 * W + x0]) / ((x1 - x0) * (y1 - y0));
    // white paper stays white; ink is clearly darker than its surroundings
    const v = Math.max(0, Math.min(255, ((grey[y * w + x] / Math.max(1, mean)) - lo) * 255 / band));
    const i = (y * w + x) * 4; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  // Not toBlob: a hidden page draws no frames, and Android then puts that work off for many seconds.
  return decode(c.toDataURL('image/png').split(',')[1]);
}

async function read({ id, lang, image, max, lo, band }) {
  try {
    if (!worker) {
      worker = new Worker(URL.createObjectURL(new Blob([document.getElementById('core').textContent, '\n', WORKER], { type: 'text/javascript' })));
      worker.onmessage = (e) => reply({ ocr: e.data });
      worker.onerror = (e) => reply({ ocr: { id: 'worker', error: e.message || 'worker' } });
    }
    const key = [max, lo, band, image].join('|');
    if (last.key !== key) last = { key, png: prepare(image, max, lo, band) };
    const png = await last.png;
    const models = lang.split('+').filter((l) => !sent.has(l)).map((l) => { sent.add(l); return [l, gunzipSync(bytes(l))]; });
    worker.postMessage({ id, lang, image: png, models });
  } catch (e) { reply({ ocr: { id, error: String((e && e.message) || e) } }); }
}
const receive = (e) => { let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : null; } catch { return; } if (m?.read) void read(m.read); };
window.addEventListener('message', receive); document.addEventListener('message', receive);
reply({ ocr: { ready: true } });
