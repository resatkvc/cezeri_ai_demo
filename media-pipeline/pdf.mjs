import fs from 'node:fs';
import path from 'node:path';
import { ROOT, browser, bundlePage, loadApp, openPage } from './lib.mjs';
const { topics, units, getSubject } = await loadApp('src/content/index.ts', 'pdf');
const out = path.join(ROOT, 'assets/pdf');
fs.mkdirSync(out, { recursive: true });
const css = `@page{size:A4;margin:0}body{width:auto!important;height:auto!important;overflow:visible!important;font:400 11.5pt/1.5 Barlow_500Medium;color:#334451}
header{background:#0F2E4A;color:#fff;padding:9mm 16mm;display:flex;gap:4mm;align-items:center}header div{flex:1;display:flex;flex-direction:column;line-height:1.25}header strong{font:15pt Barlow_800ExtraBold}header span,header em{font:10pt Barlow_600SemiBold;color:#B9CBD9;font-style:normal}
main{padding:9mm 16mm}h1{font:22pt/1.15 Barlow_800ExtraBold;color:#06213B}h2{font:13pt Barlow_700Bold;color:#06213B;margin-bottom:2mm}.goal{font-family:Barlow_600SemiBold;color:#7E5A12;margin:1mm 0 4mm}b{font-family:Barlow_700Bold;font-weight:400}
.two{display:grid;grid-template-columns:86mm 1fr;gap:7mm;margin:5mm 0;align-items:center}.board{border-radius:4mm;width:100%}ul,ol{padding-left:5mm}li{margin-bottom:1mm}.ex{background:#FBF1DA;border-radius:4mm;padding:4mm 6mm;margin-bottom:5mm}
.q{margin-bottom:2.6mm;break-inside:avoid}.op{display:flex;flex-wrap:wrap;gap:1mm 7mm;padding-left:5mm}.key{margin-top:3mm;font:9pt Barlow_600SemiBold;color:#5F7280;border-top:1px solid #E3E1D6;padding-top:2mm}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.05;margin:0 1.3mm 0 .6mm;font-size:.88em}.fr b+b{border-top:1.2px solid}`;
const b = await browser();
const p = await openPage(b, await bundlePage('pdf-page.jsx'), 794, 1123);
await p.addStyleTag({ content: css });
for (const t of topics) for (const lang of ['tr', 'en']) {
  await p.evaluate((d) => window.doc(d), { t, lang, subject: getSubject(t.subjectId).title[lang], unit: units.find((u) => u.id === t.unitId).title[lang] });
  await p.pdf({ path: path.join(out, `${t.id}.${lang}.pdf`), format: 'A4', printBackground: true });
}
b.process()?.kill('SIGKILL');
process.exit(0);
