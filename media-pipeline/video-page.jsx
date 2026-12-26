import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Visual, seg } from '@/visuals/Visual';
import { MarkShape } from '@/brand';

const W = 1280, H = 720;
/** The part of the classroom picture (1600 x 1000) that the film shows, and where board and teacher are in it. See src/features/room/stage.ts. */
const VIEW = { x: 40, y: 0, k: W / 1500 };
const SCREEN = { x: 528.6, y: 53.6, w: 971.4, h: 546.4 };
const FILMED = { x: 0, y: 270, w: 640, h: 700 };
const at = (r) => ({ position: 'absolute', left: (r.x - VIEW.x) * VIEW.k, top: (r.y - VIEW.y) * VIEW.k, width: r.w * VIEW.k, height: r.h * VIEW.k });

const wrap = (text, max) => { const rows = []; let row = ''; for (const w of text.split(' ')) { if (row && (row + ' ' + w).length > max) { rows.push(row); row = w; } else row = row ? row + ' ' + w : w; } return [...rows, row]; };

function Frame({ d, f }) {
  const time = f / d.fps;
  const scene = d.scenes.find((s) => time < s.end) ?? d.scenes[d.scenes.length - 1];
  const i = d.scenes.indexOf(scene);
  const len = scene.end - scene.start;
  const local = time - scene.start;
  const t = Math.min(1, local / Math.max(2.5, len * 0.82));
  const fade = Math.min(seg(local, 0, 0.35), i === d.scenes.length - 1 ? 1 : 1 - seg(local, len - 0.25, len));
  const cap = scene.lines.find((l) => time >= l.start - 0.05 && time < l.end + 0.18);
  const rows = cap ? wrap(cap.text, 66) : [];
  const title = wrap(scene.kind === 'intro' ? d.unit : scene.title, 17);
  return (
    <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>
      <img src={d.room} style={at({ x: 0, y: 0, w: 1600, h: 1000 })} />
      <svg viewBox="0 0 640 360" style={{ ...at(SCREEN), background: '#0F2E4A' }}><g opacity={fade}><Visual spec={scene.visual} t={t} lang={d.lang} /></g></svg>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform="translate(136,26) scale(0.4)"><MarkShape /></g>
        <text x={184} y={53} fill="#0F2E4A" fontFamily="Barlow_800ExtraBold" fontSize={21}>Cezeri AI</text>
        {scene.kind === 'intro' && <text x={138} y={112 + title.length * 34} fill="#4A6072" fontFamily="Barlow_500Medium" fontSize={17}>{d.lang === 'tr' ? 'Yapay zekâ sesi' : 'AI generated voice'}</text>}
        <g opacity={fade}>{title.map((r, k) => <text key={k} x={138} y={106 + k * 34} fill="#0F2E4A" fontFamily="Barlow_800ExtraBold" fontSize={29}>{r}</text>)}</g>
      </svg>
      <canvas id="teacher" width={832} height={910} style={at(FILMED)} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
        {rows.length > 0 && <g>
          <rect x={400} y={692 - rows.length * 33 - 12} width={844} height={rows.length * 33 + 18} rx={13} fill="#06213B" opacity={0.9} />
          {rows.map((r, k) => <text key={k} x={822} y={692 - (rows.length - 1 - k) * 33 - 9} fill="#fff" fontFamily="Barlow_600SemiBold" fontSize={25} textAnchor="middle">{r}</text>)}
        </g>}
        <rect x={0} y={714} width={(W * time) / d.total} height={6} fill="#E8B240" />
      </svg>
    </div>
  );
}

const CLIP_FPS = 15;
let clips = null; let shadow = null; let loaded = '';
const bitmap = async (url) => createImageBitmap(await (await fetch(url)).blob());
/** Loads the filmed teacher: { talk: [urls], point: [...], idle: [...] }. */
window.cast = async (id, urls, shadowUrl) => {
  if (loaded === id) return;
  clips = {}; for (const [k, list] of Object.entries(urls)) clips[k] = await Promise.all(list.map(bitmap));
  shadow = await bitmap(shadowUrl); loaded = id;
};

/** Which picture of which clip belongs to a moment: gestures while speaking, standing in the pauses. */
function acting(d, time) {
  const say = d.speech.find((s) => time >= s[0] - 0.1 && time < s[1] + 0.12);
  const idle = clips.idle[Math.floor(time * CLIP_FPS) % clips.idle.length];
  if (!say) return [[idle, 1]];
  let x = Math.max(0, time - say[0] + 0.1); let k = d.speech.indexOf(say); let name;
  for (;;) { name = k % 2 ? 'point' : 'talk'; const l = clips[name].length / CLIP_FPS; if (x < l) break; x -= l; k++; }
  const edge = Math.min(1, (time - say[0] + 0.1) / 0.15, (say[1] + 0.12 - time) / 0.15);
  return [[idle, 1], [clips[name][Math.min(clips[name].length - 1, Math.floor(x * CLIP_FPS))], Math.max(0, edge)]];
}

const root = createRoot(document.getElementById('root'));
window.renderAt = (f) => {
  const d = window.DATA;
  flushSync(() => root.render(<Frame d={d} f={f} />));
  const c = document.getElementById('teacher'); const g = c.getContext('2d');
  g.globalAlpha = 1; g.globalCompositeOperation = 'copy'; g.drawImage(shadow, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
  const [a, b] = acting(d, f / d.fps);
  if (!b || b[1] < 1) g.drawImage(a[0], 0, 0);
  if (b && b[1] > 0) { g.globalAlpha = b[1]; g.drawImage(b[0], 0, 0); }
};
