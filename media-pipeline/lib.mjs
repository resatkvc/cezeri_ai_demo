import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '..');
export const WORK = path.join(HERE, '.work');
fs.mkdirSync(WORK, { recursive: true });
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const opts = {
  bundle: true, write: false, jsx: 'automatic',
  alias: { 'react-native-svg': path.join(HERE, 'svg-shim.jsx'), '@': path.join(ROOT, 'src') },
  nodePaths: [path.join(ROOT, 'node_modules')], loader: { '.ts': 'ts', '.tsx': 'tsx' }, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error',
};
export async function bundlePage(entry) {
  const r = await build({ ...opts, entryPoints: [path.join(HERE, entry)], format: 'iife', minify: true });
  return r.outputFiles[0].text;
}
/** Loads app TypeScript (content data) into Node. */
export async function loadApp(rel, tag = '') {
  const out = path.join(WORK, rel.replace(/\W/g, '_') + tag + process.pid + '.mjs');
  await build({ ...opts, write: true, outfile: out, entryPoints: [path.join(ROOT, rel)], format: 'esm', platform: 'node' });
  const m = await import(out);
  fs.unlinkSync(out);
  return m;
}
export function fontCss() {
  const f = { Barlow_500Medium: '500Medium', Barlow_600SemiBold: '600SemiBold', Barlow_700Bold: '700Bold', Barlow_800ExtraBold: '800ExtraBold' };
  return Object.entries(f).map(([n, d]) => `@font-face{font-family:${n};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(ROOT, 'node_modules/@expo-google-fonts/barlow', d, n + '.ttf')).toString('base64')})}`).join('');
}
export async function browser() {
  return puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--force-color-profile=srgb'] });
}
export async function openPage(b, js, w, h) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h });
  await p.setContent(`<!doctype html><meta charset=utf8><style>${fontCss()}*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}</style><div id=root></div>`);
  await p.addScriptTag({ content: js });
  await p.evaluate(() => Promise.all(['Barlow_500Medium', 'Barlow_600SemiBold', 'Barlow_700Bold', 'Barlow_800ExtraBold'].map((f) => document.fonts.load(`20px ${f}`, 'ğüşİ'))));
  return p;
}
