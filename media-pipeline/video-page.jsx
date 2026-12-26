import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { TeacherFigure } from '@/teachers/TeacherFigure';
import { BlueprintBackdrop, Visual, seg } from '@/visuals/Visual';
import { MarkShape } from '@/brand';

const W = 1280, H = 720;
function Frame({ d, f }) {
  const time = f / d.fps;
  const scene = d.scenes.find((s) => time < s.end) ?? d.scenes[d.scenes.length - 1];
  const i = d.scenes.indexOf(scene);
  const len = scene.end - scene.start;
  const local = time - scene.start;
  const t = Math.min(1, local / Math.max(2.5, len * 0.82));
  const fade = Math.min(seg(local, 0, 0.35), i === d.scenes.length - 1 ? 1 : 1 - seg(local, len - 0.25, len));
  const cap = scene.lines.find((l) => time >= l.start - 0.05 && time < l.end + 0.18);
  const blink = time % 3.7 < 0.14 ? 1 : 0;
  const intro = scene.kind === 'intro';
  const env = d.env[f] ?? 0;
  const capRows = [];
  if (cap) { let row = ''; for (const w of cap.text.split(' ')) { if ((row + ' ' + w).length > 62) { capRows.push(row); row = w; } else row = row ? row + ' ' + w : w; } capRows.push(row); }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ background: 'linear-gradient(135deg,#0F2E4A,#06213B)', display: 'block' }}>
      <BlueprintBackdrop w={W} h={H} time={time} />
      <g transform="translate(40,26) scale(0.44)"><MarkShape /></g>
      <text x={96} y={57} fill="#fff" fontFamily="Barlow_800ExtraBold" fontSize={24}>Cezeri AI</text>
      <text x={1240} y={56} fill="#B9CBD9" fontFamily="Barlow_600SemiBold" fontSize={20} textAnchor="end">{intro ? d.unit : d.title}</text>
      <g opacity={fade}>
        {!intro && <text x={52} y={120} fill="#E8B240" fontFamily="Barlow_700Bold" fontSize={30}>{scene.title}</text>}
        <g transform={`translate(${intro ? 60 : 52},${intro ? 110 : 142}) scale(1.36)`}>
          {!intro && <rect x={0} y={0} width={640} height={360} rx={16} fill="#0B2A45" stroke="#24486A" strokeWidth={1.5} />}
          <Visual spec={scene.visual} t={t} lang={d.lang} />
        </g>
      </g>
      <g transform="translate(934,334) scale(1.14)"><TeacherFigure id={d.teacher} mouth={env} blink={blink} look={intro ? 0 : -0.6 * seg(local, 0.4, 0.9)} arm={0.35 + 0.35 * Math.sin(time * 0.9)} time={time} mood={env > 0.05 ? 'idle' : 'happy'} /></g>
      {capRows.length > 0 && <g>
        <rect x={52} y={690 - capRows.length * 32 - 10} width={870} height={capRows.length * 32 + 14} rx={12} fill="#06213B" opacity={0.82} />
        {capRows.map((r, k) => <text key={k} x={487} y={690 - (capRows.length - 1 - k) * 32 - 10} fill="#fff" fontFamily="Barlow_600SemiBold" fontSize={24} textAnchor="middle">{r}</text>)}
      </g>}
      <rect x={0} y={714} width={(W * time) / d.total} height={6} fill="#E8B240" />
    </svg>
  );
}
const root = createRoot(document.getElementById('root'));
window.renderAt = (f) => flushSync(() => root.render(<Frame d={window.DATA} f={f} />));
