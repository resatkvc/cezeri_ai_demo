import React from 'react';
import { Circle, Ellipse, G, Line, Path, Rect, Text } from 'react-native-svg';

import type { Lang } from '@/content/types';
import { gcd, lcm } from '@/domain/fraction';

import type { Fr, VisualSpec } from './types';

/** Board coordinate system shared by the app and the video renderer. */
export const BOARD = { w: 640, h: 360 };

const P = {
  gold: '#E8B240',
  cream: '#F7F5ED',
  sky: '#7FB7E6',
  mint: '#63CDB0',
  coral: '#F0906F',
  panel: '#123A5C',
  line: '#3D6486',
  deep: '#06213B',
};
const BOLD = 'Barlow_700Bold';
const SEMI = 'Barlow_600SemiBold';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Eased progress of a sub-window [from, to] of t. */
export const seg = (t: number, from: number, to: number) => {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type TProps = { x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; semi?: boolean; children: string };
function T({ x, y, size = 24, fill = P.cream, anchor = 'middle', o = 1, semi, children }: TProps) {
  return (
    <Text x={x} y={y + size * 0.35} fontSize={size} fill={fill} textAnchor={anchor} opacity={o} fontFamily={semi ? SEMI : BOLD}>
      {children}
    </Text>
  );
}

function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && (line + ' ' + w).length > max) {
      out.push(line);
      line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

function Lines({ text, x, y, size, max, fill, o, semi }: { text: string; x: number; y: number; size: number; max: number; fill?: string; o?: number; semi?: boolean }) {
  const rows = wrap(text, max);
  const top = y - ((rows.length - 1) * size * 1.2) / 2;
  return (
    <G>
      {rows.map((r, i) => (
        <T key={i} x={x} y={top + i * size * 1.2} size={size} fill={fill} o={o} semi={semi}>
          {r}
        </T>
      ))}
    </G>
  );
}

function Frac({ n, d, x, y, size = 34, fill = P.cream, o = 1 }: { n: number | string; d: number | string; x: number; y: number; size?: number; fill?: string; o?: number }) {
  const w = Math.max(String(n).length, String(d).length) * size * 0.56 + 10;
  return (
    <G opacity={o}>
      <T x={x} y={y - size * 0.62} size={size} fill={fill}>
        {String(n)}
      </T>
      <Line x1={x - w / 2} x2={x + w / 2} y1={y} y2={y} stroke={fill} strokeWidth={3} strokeLinecap="round" />
      <T x={x} y={y + size * 0.62} size={size} fill={fill}>
        {String(d)}
      </T>
    </G>
  );
}

function Bar({ f, x, y, w, h, fill, k, extra = 1, ek = 0 }: { f: Fr; x: number; y: number; w: number; h: number; fill: string; k: number; extra?: number; ek?: number }) {
  const step = w / f.d;
  return (
    <G>
      <Rect x={x} y={y} width={w} height={h} rx={6} fill={P.panel} />
      {Array.from({ length: Math.min(f.n, f.d) }, (_, i) => (
        <Rect key={i} x={x + i * step} y={y} width={step} height={h} fill={fill} opacity={seg(k, i / (f.n + 1), (i + 2) / (f.n + 1))} />
      ))}
      {ek > 0 &&
        Array.from({ length: f.d * extra - 1 }, (_, i) => (
          <Line key={`e${i}`} x1={x + ((i + 1) * w) / (f.d * extra)} x2={x + ((i + 1) * w) / (f.d * extra)} y1={y} y2={y + h * ek} stroke={P.deep} strokeWidth={1.6} />
        ))}
      {Array.from({ length: f.d - 1 }, (_, i) => (
        <Line key={`d${i}`} x1={x + (i + 1) * step} x2={x + (i + 1) * step} y1={y} y2={y + h} stroke={P.deep} strokeWidth={3} />
      ))}
      <Rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke={P.cream} strokeWidth={2.5} />
    </G>
  );
}

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
  return `M ${cx} ${cy} L ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)} Z`;
};

/** A pizza with `f` of it left on the plate; `cut` adds the finer slices of the common denominator. */
function Pizza({ f, parts, cut, cx, cy, r, k }: { f: Fr; parts: number; cut: number; cx: number; cy: number; r: number; k: number }) {
  const from = -Math.PI / 2;
  const end = from + (Math.PI * 2 * f.n) / f.d;
  const full = f.n >= f.d;
  const ray = (i: number, n: number) => from + (i * Math.PI * 2) / n;
  const line = (a: number, w: number, o: number, key: string) => <Line key={key} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} stroke="#8A3B12" strokeWidth={w} opacity={o} />;
  // toppings sit in the middle of the finest slices, so no cut runs through them
  const spots = Array.from({ length: Math.round((parts * f.n) / f.d) }, (_, i) => ray(i + 0.5, parts));
  return (
    <G opacity={k}>
      <Circle cx={cx} cy={cy} r={r + 12} fill="#E9EEF2" />
      <Circle cx={cx} cy={cy} r={r + 4} fill="#CBD5DD" />
      {full ? <Circle cx={cx} cy={cy} r={r} fill="#C9812F" /> : <Path d={arc(cx, cy, r, from, end)} fill="#C9812F" />}
      {full ? <Circle cx={cx} cy={cy} r={r * 0.88} fill="#F3C24C" /> : <Path d={arc(cx, cy, r * 0.88, from, end)} fill="#F3C24C" />}
      {spots.map((a, i) => (
        <G key={i}>
          <Circle cx={cx + r * 0.6 * Math.cos(a)} cy={cy + r * 0.6 * Math.sin(a)} r={r * (parts > 8 ? 0.09 : 0.13)} fill="#B8402A" />
          <Circle cx={cx + r * 0.36 * Math.cos(a)} cy={cy + r * 0.36 * Math.sin(a)} r={r * 0.045} fill="#4F8F56" />
        </G>
      ))}
      {Array.from({ length: Math.round((parts * f.n) / f.d) + 1 }, (_, i) => line(ray(i, parts), 2, cut, `c${i}`))}
      {Array.from({ length: f.n + 1 }, (_, i) => line(ray(i, f.d), 3, 1, `s${i}`))}
    </G>
  );
}

/** "{1/2} + {1/3}" -> tokens; braces mark stacked fractions. */
export const formulaTokens = (s: string) =>
  s
    .split(/(\{[^}]+\})/)
    .filter(Boolean)
    .map((p) => {
      const m = p.match(/^\{([^/}]+)\/([^}]+)\}$/);
      return m ? { n: m[1], d: m[2] } : { s: p.trim() };
    })
    .filter((t) => 'n' in t || t.s);

function FormulaRow({ text, y, size, fill, o }: { text: string; y: number; size: number; fill: string; o: number }) {
  const toks = formulaTokens(text);
  const ws = toks.map((t) => ('n' in t ? Math.max(t.n!.length, t.d!.length) * size * 0.5 + 18 : t.s!.length * size * 0.52 + 14));
  const left = BOARD.w / 2 - ws.reduce((a, b) => a + b, 0) / 2;
  return (
    <G opacity={o}>
      {toks.map((t, i) => {
        const cx = left + ws.slice(0, i).reduce((a, b) => a + b, 0) + ws[i] / 2;
        return 'n' in t ? (
          <Frac key={i} n={t.n!} d={t.d!} x={cx} y={y} size={size * 0.82} fill={fill} />
        ) : (
          <T key={i} x={cx} y={y} size={size} fill={fill}>
            {t.s!}
          </T>
        );
      })}
    </G>
  );
}

function Arrow({ x1, y1, x2, y2, color, w = 6 }: { x1: number; y1: number; x2: number; y2: number; color: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = w * 2.6;
  const p = (da: number) => `${x2 - h * Math.cos(a + da)} ${y2 - h * Math.sin(a + da)}`;
  return (
    <G>
      <Line x1={x1} y1={y1} x2={x2 - h * 0.6 * Math.cos(a)} y2={y2 - h * 0.6 * Math.sin(a)} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <Path d={`M ${x2} ${y2} L ${p(0.5)} L ${p(-0.5)} Z`} fill={color} />
    </G>
  );
}

type Props = { spec: VisualSpec; t: number; lang: Lang };

/** Draws one board picture. `t` runs 0→1 and is the only animation input, so frames are reproducible. */
export function Visual({ spec, t, lang }: Props) {
  switch (spec.kind) {
    case 'title': {
      const k = seg(t, 0, 0.35);
      const extra = (wrap(spec.text[lang], 24).length - 1) * 27;
      return (
        <G>
          <Rect x={320 - 60 * k} y={118 - extra} width={120 * k} height={5} rx={2.5} fill={P.gold} />
          <Lines text={spec.text[lang]} x={320} y={172} size={44} max={24} o={k} />
          <Lines text={spec.sub[lang]} x={320} y={252 + extra} size={22} max={48} fill={P.sky} o={seg(t, 0.2, 0.5)} semi />
        </G>
      );
    }
    case 'fracBars': {
      const n = spec.items.length;
      const gap = 300 / n;
      return (
        <G>
          {spec.items.map((f, i) => {
            const y = 30 + gap * i + gap / 2 - 26;
            const k = seg(t, (i * 0.7) / n, (i * 0.7) / n + 0.4);
            return (
              <G key={i}>
                <Frac n={f.n} d={f.d} x={80} y={y + 26} size={30} o={k} fill={P.gold} />
                <Bar f={f} x={140} y={y} w={440} h={52} fill={[P.gold, P.sky, P.mint][i % 3]} k={k} />
              </G>
            );
          })}
        </G>
      );
    }
    case 'pizza': {
      const step = (Math.PI * 2) / spec.d;
      return (
        <G>
          <Circle cx={230} cy={180} r={130} fill={P.panel} />
          {Array.from({ length: spec.d }, (_, i) => (
            <Path key={i} d={arc(230, 180, 126, i * step - Math.PI / 2, (i + 1) * step - Math.PI / 2)} fill={i < spec.n ? P.gold : P.panel} opacity={i < spec.n ? seg(t, 0.25 + i * 0.12, 0.45 + i * 0.12) : 1} stroke={P.cream} strokeWidth={3} />
          ))}
          <Frac n={spec.n} d={spec.d} x={470} y={180} size={76} o={seg(t, 0.4, 0.65)} fill={P.gold} />
        </G>
      );
    }
    case 'pizzas': {
      const m = lcm(spec.a.d, spec.b.d);
      const cut = seg(t, 0.42, 0.62);
      const sum = seg(t, 0.74, 0.9);
      const parts = [spec.a, spec.b].map((f) => (f.n * m) / f.d);
      return (
        <G>
          {[spec.a, spec.b].map((f, i) => {
            const x = 100 + i * 200;
            const col = i ? P.sky : P.gold;
            return (
              <G key={i}>
                <Pizza f={f} parts={m} cut={cut} cx={x} cy={138} r={66} k={seg(t, i * 0.13, 0.12 + i * 0.13)} />
                <Frac n={f.n} d={f.d} x={x - 40 * cut} y={278} size={36} fill={col} o={seg(t, 0.06 + i * 0.13, 0.13 + i * 0.13)} />
                <T x={x} y={278} size={28} o={cut}>=</T>
                <Frac n={parts[i]} d={m} x={x + 40} y={278} size={36} fill={col} o={cut} />
              </G>
            );
          })}
          <T x={200} y={138} size={36} o={seg(t, 0.26, 0.34)}>+</T>
          <T x={402} y={138} size={36} o={sum}>=</T>
          <G opacity={sum}>
            <Pizza f={{ n: Math.min(parts[0] + parts[1], m), d: m }} parts={m} cut={1} cx={516} cy={138} r={78} k={1} />
            <Frac n={parts[0] + parts[1]} d={m} x={516} y={284} size={46} fill={P.mint} />
          </G>
        </G>
      );
    }
    case 'equalize': {
      const m = lcm(spec.a.d, spec.b.d);
      const ka = m / spec.a.d;
      const kb = m / spec.b.d;
      const a2 = spec.a.n * ka;
      const b2 = spec.b.n * kb;
      const split = seg(t, 0.32, 0.55);
      const res = seg(t, 0.7, 0.88);
      const total = spec.op === '-' ? a2 - b2 : a2 + b2;
      const rows: [Fr, number, number, string, number][] = [
        [spec.a, ka, a2, P.gold, spec.op ? 24 : 90],
        [spec.b, kb, b2, P.sky, spec.op ? 112 : 196],
      ];
      return (
        <G>
          {rows.map(([f, k, n2, col, y], i) => (
            <G key={i}>
              <Frac n={f.n} d={f.d} x={50} y={y + 32} size={28} fill={col} />
              <Bar f={f} x={92} y={y} w={400} h={64} fill={col} k={seg(t, 0, 0.25)} extra={k} ek={split} />
              <T x={524} y={y + 32} size={26} o={split}>
                =
              </T>
              <Frac n={n2} d={m} x={576} y={y + 32} size={28} fill={col} o={split} />
            </G>
          ))}
          {spec.op && (
            <G opacity={res}>
              <Line x1={40} x2={600} y1={200} y2={200} stroke={P.line} strokeWidth={2} />
              {Array.from({ length: m }, (_, i) => {
                const inA = i < a2;
                const on = spec.op === '+' ? i < Math.min(total, m) : i < total;
                return <Rect key={i} x={92 + (i * 400) / m} y={222} width={400 / m} height={50} fill={on ? (spec.op === '+' ? (inA ? P.gold : P.sky) : P.mint) : P.panel} stroke={P.deep} strokeWidth={1.6} />;
              })}
              <Rect x={92} y={222} width={400} height={50} rx={6} fill="none" stroke={P.cream} strokeWidth={2.5} />
              <Frac n={total} d={m} x={576} y={247} size={30} fill={P.mint} />
              <T x={292} y={318} size={26}>{`${a2} ${spec.op === '+' ? '+' : '−'} ${b2} = ${total}`}</T>
            </G>
          )}
        </G>
      );
    }
    case 'fracMul': {
      const { a, b } = spec;
      const [x, y, w, h] = [70, 50, 300, 260];
      const k1 = seg(t, 0.05, 0.35);
      const k2 = seg(t, 0.35, 0.65);
      const g = gcd(a.n * b.n, a.d * b.d);
      return (
        <G>
          <Rect x={x} y={y} width={w} height={h} fill={P.panel} />
          <Rect x={x} y={y} width={((w * a.n) / a.d) * k1} height={h} fill={P.gold} opacity={0.75} />
          <Rect x={x} y={y} width={w} height={((h * b.n) / b.d) * k2} fill={P.sky} opacity={0.55} />
          <Rect x={x} y={y} width={(w * a.n) / a.d} height={(h * b.n) / b.d} fill={P.mint} opacity={seg(t, 0.65, 0.8)} />
          {Array.from({ length: a.d + 1 }, (_, i) => (
            <Line key={`v${i}`} x1={x + (i * w) / a.d} x2={x + (i * w) / a.d} y1={y} y2={y + h} stroke={P.cream} strokeWidth={2} />
          ))}
          {Array.from({ length: b.d + 1 }, (_, i) => (
            <Line key={`h${i}`} x1={x} x2={x + w} y1={y + (i * h) / b.d} y2={y + (i * h) / b.d} stroke={P.cream} strokeWidth={2} opacity={k2} />
          ))}
          <Frac n={a.n} d={a.d} x={430} y={120} size={34} fill={P.gold} o={k1} />
          <T x={478} y={120} size={30} o={k2}>
            ×
          </T>
          <Frac n={b.n} d={b.d} x={526} y={120} size={34} fill={P.sky} o={k2} />
          <G opacity={seg(t, 0.7, 0.85)}>
            <T x={425} y={240} size={30}>
              =
            </T>
            <Frac n={a.n * b.n} d={a.d * b.d} x={478} y={240} size={36} fill={P.mint} />
            {g > 1 && (
              <G>
                <T x={532} y={240} size={30}>
                  =
                </T>
                <Frac n={(a.n * b.n) / g} d={(a.d * b.d) / g} x={582} y={240} size={36} fill={P.mint} />
              </G>
            )}
          </G>
        </G>
      );
    }
    case 'grid100': {
      const s = 28;
      const shown = Math.round(spec.p * seg(t, 0.08, 0.7));
      return (
        <G>
          {Array.from({ length: 100 }, (_, i) => (
            <Rect key={i} x={60 + (i % 10) * s} y={40 + Math.floor(i / 10) * s} width={s - 3} height={s - 3} rx={3} fill={i < shown ? P.gold : P.panel} />
          ))}
          <T x={480} y={110} size={68} fill={P.gold}>
            {lang === 'tr' ? `%${shown}` : `${shown}%`}
          </T>
          <G opacity={seg(t, 0.65, 0.85)}>
            <Frac n={spec.p} d={100} x={420} y={215} size={32} />
            <T x={470} y={215} size={28}>
              =
            </T>
            <T x={540} y={215} size={34}>
              {(spec.p / 100).toFixed(2).replace('.', lang === 'tr' ? ',' : '.')}
            </T>
          </G>
          {spec.label && <Lines text={spec.label[lang]} x={480} y={300} size={20} max={24} fill={P.sky} o={seg(t, 0.7, 0.9)} semi />}
        </G>
      );
    }
    case 'placeValue': {
      const tr = lang === 'tr';
      const names = tr ? ['Birler', 'Onda birler', 'Yüzde birler'] : ['Ones', 'Tenths', 'Hundredths'];
      const ds = [spec.int, ...spec.dec.split('')];
      return (
        <G>
          {ds.map((d, i) => {
            const k = seg(t, i * 0.2, i * 0.2 + 0.25);
            const x = 60 + i * 180;
            return (
              <G key={i} opacity={k}>
                <Rect x={x} y={70 + (1 - k) * 20} width={160} height={170} rx={14} fill={P.panel} stroke={i === 0 ? P.gold : P.sky} strokeWidth={3} />
                <T x={x + 80} y={150 + (1 - k) * 20} size={84} fill={i === 0 ? P.gold : P.cream}>
                  {d}
                </T>
                <T x={x + 80} y={218 + (1 - k) * 20} size={19} fill={P.sky} semi>
                  {names[i]}
                </T>
              </G>
            );
          })}
          <Circle cx={230} cy={186} r={8} fill={P.coral} opacity={seg(t, 0.15, 0.3)} />
          <T x={320} y={296} size={36} fill={P.gold} o={seg(t, 0.65, 0.85)}>
            {`${spec.int}${tr ? ',' : '.'}${spec.dec}`}
          </T>
        </G>
      );
    }
    case 'ratio': {
      const dot = (i: number, y: number, col: string, k: number) => <Circle key={i} cx={110 + i * 58} cy={y} r={22 * k} fill={col} />;
      return (
        <G>
          <T x={74} y={46} size={22} fill={P.gold} anchor="start">
            {spec.names[0][lang]}
          </T>
          {Array.from({ length: spec.a }, (_, i) => dot(i, 92, P.gold, seg(t, i * 0.06, i * 0.06 + 0.2)))}
          <T x={74} y={156} size={22} fill={P.sky} anchor="start">
            {spec.names[1][lang]}
          </T>
          {Array.from({ length: spec.b }, (_, i) => dot(i, 202, P.sky, seg(t, 0.25 + i * 0.06, 0.45 + i * 0.06)))}
          <G opacity={seg(t, 0.65, 0.85)}>
            <T x={250} y={300} size={44}>{`${spec.a} : ${spec.b}`}</T>
            <T x={340} y={300} size={36}>
              =
            </T>
            <Frac n={spec.a} d={spec.b} x={400} y={300} size={40} fill={P.mint} />
          </G>
        </G>
      );
    }
    case 'balance': {
      const sway = Math.sin(t * 22) * 9 * (1 - seg(t, 0, 0.6));
      const r = (sway * Math.PI) / 180;
      const end = (s: number) => ({ x: 320 + s * 190 * Math.cos(r), y: 90 + s * 190 * Math.sin(r) });
      return (
        <G>
          <Path d="M 312 90 L 328 90 L 336 300 L 304 300 Z" fill={P.gold} />
          <Rect x={240} y={298} width={160} height={14} rx={7} fill={P.gold} />
          <Line x1={end(-1).x} y1={end(-1).y} x2={end(1).x} y2={end(1).y} stroke={P.gold} strokeWidth={10} strokeLinecap="round" />
          <Circle cx={320} cy={90} r={14} fill={P.deep} stroke={P.gold} strokeWidth={6} />
          {[-1, 1].map((s) => {
            const e = end(s);
            return (
              <G key={s}>
                <Line x1={e.x} y1={e.y} x2={e.x - 66} y2={e.y + 120} stroke={P.cream} strokeWidth={2} />
                <Line x1={e.x} y1={e.y} x2={e.x + 66} y2={e.y + 120} stroke={P.cream} strokeWidth={2} />
                <Path d={`M ${e.x - 80} ${e.y + 120} A 80 34 0 0 0 ${e.x + 80} ${e.y + 120} Z`} fill={P.panel} stroke={P.gold} strokeWidth={4} />
                <Rect x={e.x - 62} y={e.y + 68} width={124} height={52} rx={8} fill={s < 0 ? P.sky : P.mint} />
                <T x={e.x} y={e.y + 94} size={26} fill={P.deep}>
                  {s < 0 ? spec.left : spec.right}
                </T>
              </G>
            );
          })}
        </G>
      );
    }
    case 'angles': {
      const n = spec.degs.length;
      const w = 640 / n;
      return (
        <G>
          {spec.degs.map(({ deg, name }, i) => {
            const k = seg(t, i * 0.22, i * 0.22 + 0.35);
            const a = (deg * k * Math.PI) / 180;
            const L = Math.min(110, w * 0.42);
            const cx = deg > 90 ? w * i + w * 0.5 : w * i + w * 0.3;
            return (
              <G key={i}>
                <Path d={`M ${cx} 200 L ${cx + 42} 200 A 42 42 0 ${deg * k > 180 ? 1 : 0} 0 ${cx + 42 * Math.cos(a)} ${200 - 42 * Math.sin(a)} Z`} fill={P.gold} opacity={0.55} />
                <Line x1={cx} y1={200} x2={cx + L} y2={200} stroke={P.cream} strokeWidth={6} strokeLinecap="round" />
                <Line x1={cx} y1={200} x2={cx + L * Math.cos(a)} y2={200 - L * Math.sin(a)} stroke={P.sky} strokeWidth={6} strokeLinecap="round" />
                <T x={w * i + w / 2} y={250} size={28} fill={P.gold} o={k}>{`${Math.round(deg * k)}°`}</T>
                <T x={w * i + w / 2} y={292} size={20} o={k} semi>
                  {name[lang]}
                </T>
              </G>
            );
          })}
        </G>
      );
    }
    case 'transversal': {
      const k = seg(t, 0, 0.3);
      const k2 = seg(t, 0.4, 0.65);
      const k3 = seg(t, 0.65, 0.9);
      const a = Math.PI / 3;
      const mark = (cx: number, cy: number, col: string, o: number) => (
        <G opacity={o}>
          <Path d={`M ${cx} ${cy} L ${cx + 40} ${cy} A 40 40 0 0 0 ${cx + 40 * Math.cos(a)} ${cy - 40 * Math.sin(a)} Z`} fill={col} opacity={0.8} />
          <T x={cx + 72} y={cy - 22} size={24} fill={col}>
            60°
          </T>
        </G>
      );
      const [x1, x2] = [320 + 110 / Math.tan(a) / 1, 320 - 0];
      return (
        <G>
          <Line x1={320 - 240 * k} x2={320 + 240 * k} y1={120} y2={120} stroke={P.cream} strokeWidth={5} strokeLinecap="round" />
          <Line x1={320 - 240 * k} x2={320 + 240 * k} y1={230} y2={230} stroke={P.cream} strokeWidth={5} strokeLinecap="round" />
          <Line x1={x2 - 100 / Math.tan(a)} y1={330} x2={x1 + 80 / Math.tan(a)} y2={40} stroke={P.sky} strokeWidth={5} strokeLinecap="round" opacity={seg(t, 0.25, 0.4)} />
          {mark(x1, 120, P.gold, k2)}
          {mark(x2, 230, P.mint, k3)}
        </G>
      );
    }
    case 'area': {
      const { b, h, shape } = spec;
      const s = Math.min(340 / b, 190 / h);
      const [W, H] = [b * s, h * s];
      const off = 70;
      const x = 80;
      const y = 60;
      const move = shape === 'parallelogram' ? seg(t, 0.3, 0.6) : 0;
      const tri = shape === 'triangle' ? seg(t, 0.3, 0.6) : 0;
      return (
        <G>
          {shape === 'parallelogram' ? (
            <G>
              <Path d={`M ${x + off} ${y} L ${x + off + W} ${y} L ${x + W} ${y + H} L ${x + off} ${y + H} Z`} fill={P.sky} />
              <G transform={`translate(${W * move}, 0)`}>
                <Path d={`M ${x + off} ${y} L ${x + off} ${y + H} L ${x} ${y + H} Z`} fill={P.gold} />
              </G>
              <Line x1={x + off} x2={x + off} y1={y} y2={y + H} stroke={P.cream} strokeWidth={3} strokeDasharray="8 6" />
            </G>
          ) : (
            <G>
              <Path d={`M ${x} ${y + H} L ${x + W} ${y + H} L ${x + off} ${y} Z`} fill={P.gold} />
              <Path d={`M ${x + W} ${y + H} L ${x + off} ${y} L ${x + off + W} ${y} Z`} fill={P.sky} opacity={0.65 * tri} />
              <Line x1={x + off} x2={x + off} y1={y} y2={y + H} stroke={P.cream} strokeWidth={3} strokeDasharray="8 6" />
            </G>
          )}
          <T x={x + off + 18} y={y + H / 2} size={24} fill={P.deep} anchor="start">{`${h} cm`}</T>
          <T x={x + W / 2} y={y + H + 28} size={24}>{`${b} cm`}</T>
          <Lines
            text={
              shape === 'parallelogram'
                ? lang === 'tr'
                  ? `Alan = ${b} × ${h} = ${b * h} cm²`
                  : `Area = ${b} × ${h} = ${b * h} cm²`
                : lang === 'tr'
                  ? `Alan = ${b} × ${h} ÷ 2 = ${(b * h) / 2} cm²`
                  : `Area = ${b} × ${h} ÷ 2 = ${(b * h) / 2} cm²`
            }
            x={320}
            y={330}
            size={28}
            max={60}
            fill={P.mint}
            o={seg(t, 0.65, 0.85)}
          />
        </G>
      );
    }
    case 'mean': {
      const avg = spec.values.reduce((a, b) => a + b, 0) / spec.values.length;
      const k = seg(t, 0.4, 0.75);
      const top = Math.max(...spec.values);
      const w = 480 / spec.values.length;
      const s = 200 / top;
      return (
        <G>
          {spec.values.map((v, i) => {
            const hh = mix(v, avg, k) * s * seg(t, 0, 0.25);
            return (
              <G key={i}>
                <Rect x={80 + i * w + 12} y={270 - hh} width={w - 24} height={hh} rx={6} fill={k > 0.5 ? P.mint : P.sky} />
                <T x={80 + i * w + w / 2} y={296} size={24}>{String(v)}</T>
              </G>
            );
          })}
          <Line x1={70} x2={570} y1={270 - avg * s} y2={270 - avg * s} stroke={P.gold} strokeWidth={3} strokeDasharray="10 6" opacity={k} />
          <T x={320} y={334} size={26} fill={P.gold} o={k}>{`(${spec.values.join(' + ')}) ÷ ${spec.values.length} = ${avg}`}</T>
        </G>
      );
    }
    case 'spinner': {
      const step = (Math.PI * 2) / spec.parts;
      const rot = -Math.PI / 2 + step / 2 + (1 - Math.pow(1 - clamp(t / 0.6), 3)) * Math.PI * 6;
      return (
        <G>
          {Array.from({ length: spec.parts }, (_, i) => (
            <Path key={i} d={arc(210, 180, 130, i * step - Math.PI / 2, (i + 1) * step - Math.PI / 2)} fill={i < spec.fav ? P.gold : P.panel} stroke={P.cream} strokeWidth={3} />
          ))}
          <Arrow x1={210} y1={180} x2={210 + 105 * Math.cos(rot)} y2={180 + 105 * Math.sin(rot)} color={P.coral} w={8} />
          <Circle cx={210} cy={180} r={12} fill={P.coral} />
          <G opacity={seg(t, 0.6, 0.8)}>
            <T x={480} y={90} size={22} fill={P.sky} semi>
              {lang === 'tr' ? 'İstenen / Tümü' : 'Wanted / All'}
            </T>
            <Frac n={spec.fav} d={spec.parts} x={480} y={190} size={64} fill={P.gold} />
          </G>
        </G>
      );
    }
    case 'numberLine': {
      const span = spec.to - spec.from;
      const px = (v: number) => 60 + ((v - spec.from) * 520) / span;
      return (
        <G>
          <Line x1={40} x2={600} y1={200} y2={200} stroke={P.cream} strokeWidth={5} strokeLinecap="round" />
          {Array.from({ length: span + 1 }, (_, i) => spec.from + i).map((v) => (
            <G key={v}>
              <Line x1={px(v)} x2={px(v)} y1={188} y2={212} stroke={P.cream} strokeWidth={3} />
              <T x={px(v)} y={240} size={22} fill={v === 0 ? P.gold : P.cream}>
                {String(v).replace('-', '−')}
              </T>
            </G>
          ))}
          {spec.points.map((v, i) => {
            const k = seg(t, 0.2 + i * 0.25, 0.45 + i * 0.25);
            return (
              <G key={i} opacity={k}>
                <Circle cx={px(v)} cy={200 - 60 * (1 - k)} r={14} fill={[P.gold, P.mint, P.coral][i % 3]} />
                <T x={px(v)} y={150} size={30} fill={[P.gold, P.mint, P.coral][i % 3]}>
                  {String(v).replace('-', '−')}
                </T>
              </G>
            );
          })}
        </G>
      );
    }
    case 'formula': {
      const n = spec.lines.length;
      const gap = Math.min(92, 320 / n);
      const longest = Math.max(...spec.lines.map((l) => l[lang].length));
      const size = Math.min(n > 3 ? 32 : 40, 1080 / longest);
      return (
        <G>
          {spec.lines.map((l, i) => (
            <FormulaRow key={i} text={l[lang]} y={180 + (i - (n - 1) / 2) * gap} size={size} fill={i === n - 1 ? P.gold : P.cream} o={seg(t, (i * 0.75) / n, (i * 0.75) / n + 0.22)} />
          ))}
        </G>
      );
    }
    case 'eclipse': {
      const k = seg(t, 0.1, 0.7);
      const tr = lang === 'tr';
      const solar = spec.type === 'solar';
      const [ex, mx] = solar ? [540, 390] : [390, 540];
      const my = 170 - (1 - k) * 110;
      return (
        <G>
          <Path d={`M 150 ${170 - 60} L ${solar ? mx : ex} ${solar ? my - 18 : 170 - 34} L ${solar ? ex : mx} ${170 - 8} L ${solar ? ex : mx} ${170 + 8} L ${solar ? mx : ex} ${solar ? my + 18 : 170 + 34} L 150 ${170 + 60} Z`} fill={P.gold} opacity={0.16 * k} />
          <Circle cx={110} cy={170} r={82 + Math.sin(t * 20) * 2} fill={P.gold} opacity={0.25} />
          <Circle cx={110} cy={170} r={66} fill={P.gold} />
          <Circle cx={ex} cy={170} r={36} fill="#2F7FC1" />
          <Path d={`M ${ex - 18} ${156} q 14 -14 26 0 q -6 12 -16 10 q -10 2 -10 -10 Z`} fill={P.mint} />
          <Circle cx={mx} cy={my} r={18} fill={solar ? '#D9D6CB' : k > 0.85 ? P.coral : '#D9D6CB'} />
          <T x={110} y={276} size={22} fill={P.gold}>
            {tr ? 'Güneş' : 'Sun'}
          </T>
          <T x={ex} y={236} size={22} fill={P.sky}>
            {tr ? 'Dünya' : 'Earth'}
          </T>
          <T x={mx} y={my + 40} size={22}>
            {tr ? 'Ay' : 'Moon'}
          </T>
          <T x={320} y={326} size={26} o={seg(t, 0.7, 0.9)}>
            {solar ? (tr ? 'Güneş – Ay – Dünya' : 'Sun – Moon – Earth') : tr ? 'Güneş – Dünya – Ay' : 'Sun – Earth – Moon'}
          </T>
        </G>
      );
    }
    case 'forces': {
      const net = spec.right - spec.left;
      const dx = Math.sign(net) * seg(t, 0.55, 0.95) * Math.min(90, Math.abs(net) * 12);
      const k = seg(t, 0.05, 0.4);
      const len = (f: number) => 40 + f * 11;
      return (
        <G>
          <Line x1={40} x2={600} y1={242} y2={242} stroke={P.line} strokeWidth={4} />
          <G transform={`translate(${dx}, 0)`}>
            <Rect x={270} y={142} width={100} height={98} rx={10} fill={P.sky} />
            <Arrow x1={370} y1={190} x2={370 + len(spec.right) * k} y2={190} color={P.gold} w={9} />
            <Arrow x1={270} y1={190} x2={270 - len(spec.left) * k} y2={190} color={P.coral} w={9} />
            <T x={400 + (len(spec.right) - 30) / 2} y={150} size={24} fill={P.gold} o={k}>{`${spec.right} N`}</T>
            <T x={240 - (len(spec.left) - 30) / 2} y={150} size={24} fill={P.coral} o={k}>{`${spec.left} N`}</T>
          </G>
          <T x={320} y={308} size={28} fill={P.mint} o={seg(t, 0.5, 0.75)}>
            {net === 0 ? (lang === 'tr' ? 'Dengelenmiş: 0 N' : 'Balanced: 0 N') : `${lang === 'tr' ? 'Bileşke' : 'Net force'} = ${Math.abs(net)} N`}
          </T>
        </G>
      );
    }
    case 'density': {
      const k = seg(t, 0.1, 0.6);
      const wave = Math.sin(t * 18) * 3;
      const items: [number, number, string, string, string][] = [
        [200, 128, P.coral, lang === 'tr' ? 'Tahta' : 'Wood', '0,6'],
        [320, 186, P.mint, lang === 'tr' ? 'Plastik' : 'Plastic', '1,0'],
        [440, 268, '#A9B4BD', lang === 'tr' ? 'Demir' : 'Iron', '7,8'],
      ];
      return (
        <G>
          <Rect x={110} y={148 + wave} width={420} height={172 - wave} fill="#2F7FC1" opacity={0.6} />
          <Path d="M 110 60 L 110 322 L 530 322 L 530 60" fill="none" stroke={P.cream} strokeWidth={6} strokeLinejoin="round" />
          {items.map(([x, y, col, name, d], i) => (
            <G key={i}>
              <Rect x={x - 30} y={mix(40, y, k) - 26 + (i === 0 ? wave : 0)} width={60} height={52} rx={6} fill={col} />
              <T x={x} y={mix(40, y, k) + (i === 0 ? wave : 0)} size={20} fill={P.deep}>
                {lang === 'tr' ? d : d.replace(',', '.')}
              </T>
              <T x={x} y={28} size={20} o={k} semi>
                {name}
              </T>
            </G>
          ))}
          <T x={586} y={270} size={18} fill={P.sky} semi>
            g/cm³
          </T>
        </G>
      );
    }
    case 'words': {
      const len = (w: string) => w.length * 17 + 30;
      const rows: { w: string; tag?: { tr: string; en: string }; i: number }[][] = [[]];
      let acc = 0;
      spec.words.forEach((w, i) => {
        if (acc + len(w.w) > 580) {
          rows.push([]);
          acc = 0;
        }
        rows[rows.length - 1].push({ ...w, i });
        acc += len(w.w) + 10;
      });
      const cols = [P.gold, P.sky, P.mint, P.coral];
      let tagIx = -1;
      return (
        <G>
          {rows.map((row, r) => {
            let x = 320 - row.reduce((s, w) => s + len(w.w) + 10, -10) / 2;
            const y = 180 + (r - (rows.length - 1) / 2) * 120;
            return row.map((w) => {
              const left = x;
              x += len(w.w) + 10;
              if (w.tag) tagIx++;
              const col = w.tag ? cols[tagIx % 4] : P.cream;
              const k = w.tag ? seg(t, 0.25 + tagIx * 0.17, 0.45 + tagIx * 0.17) : 0;
              return (
                <G key={w.i} opacity={seg(t, w.i * 0.03, w.i * 0.03 + 0.15)}>
                  <Rect x={left} y={y - 30} width={len(w.w)} height={56} rx={10} fill={w.tag ? col : P.panel} opacity={w.tag ? 0.18 + 0.82 * k : 1} />
                  <T x={left + len(w.w) / 2} y={y - 2} size={28} fill={w.tag && k > 0.5 ? P.deep : P.cream}>
                    {w.w}
                  </T>
                  {w.tag && (
                    <T x={left + len(w.w) / 2} y={y + 46} size={19} fill={col} o={k} semi>
                      {w.tag[lang]}
                    </T>
                  )}
                </G>
              );
            });
          })}
        </G>
      );
    }
    case 'dialog': {
      const n = spec.lines.length;
      const gap = Math.min(84, 320 / n);
      return (
        <G>
          {spec.lines.map((l, i) => {
            const k = seg(t, (i * 0.8) / n, (i * 0.8) / n + 0.15);
            const text = typeof l.text === 'string' ? l.text : l.text[lang];
            const w = Math.min(480, text.length * 12.2 + 44);
            const x = l.me ? 600 - w : 40;
            const y = 180 + (i - (n - 1) / 2) * gap;
            return (
              <G key={i} opacity={k}>
                <Rect x={x} y={y - 27 + (1 - k) * 14} width={w} height={54} rx={18} fill={l.me ? P.gold : P.panel} />
                <T x={x + w / 2} y={y + (1 - k) * 14} size={23} fill={l.me ? P.deep : P.cream}>
                  {text}
                </T>
              </G>
            );
          })}
        </G>
      );
    }
    case 'timeline': {
      const n = spec.points.length;
      const w = 580 / n;
      return (
        <G>
          <Line x1={30} x2={30 + 580 * seg(t, 0, 0.7)} y1={180} y2={180} stroke={P.gold} strokeWidth={6} strokeLinecap="round" />
          {spec.points.map((p, i) => {
            const k = seg(t, (i * 0.65) / n + 0.05, (i * 0.65) / n + 0.25);
            const x = 30 + w * (i + 0.5);
            return (
              <G key={i} opacity={k}>
                <Circle cx={x} cy={180} r={13 * k} fill={P.deep} stroke={P.gold} strokeWidth={5} />
                <T x={x} y={130} size={24} fill={P.gold}>
                  {p.at[lang]}
                </T>
                <Lines text={p.label[lang]} x={x} y={248} size={19} max={Math.floor(w / 10)} semi />
              </G>
            );
          })}
        </G>
      );
    }
    case 'flow': {
      const n = spec.steps.length;
      const gap = 336 / n;
      const h = Math.min(54, gap - 18);
      return (
        <G>
          {spec.steps.map((s, i) => {
            const k = seg(t, (i * 0.75) / n, (i * 0.75) / n + 0.2);
            const y = 12 + gap * i + gap / 2;
            const edge = i === 0 || i === n - 1;
            return (
              <G key={i} opacity={k}>
                {i > 0 && <Arrow x1={320} y1={y - gap + h / 2 + 1} x2={320} y2={y - h / 2 - 1} color={P.gold} w={3.5} />}
                <Rect x={150} y={y - h / 2} width={340} height={h} rx={edge ? h / 2 : 8} fill={edge ? P.gold : P.panel} stroke={edge ? P.gold : P.sky} strokeWidth={2.5} />
                <T x={320} y={y} size={21} fill={edge ? P.deep : P.cream}>
                  {s[lang]}
                </T>
              </G>
            );
          })}
        </G>
      );
    }
    case 'cards': {
      const n = spec.items.length;
      const w = 600 / n;
      return (
        <G>
          {spec.items.map((it, i) => {
            const k = seg(t, (i * 0.7) / n, (i * 0.7) / n + 0.25);
            const x = 20 + i * w;
            const col = [P.gold, P.sky, P.mint, P.coral][i % 4];
            return (
              <G key={i} opacity={k}>
                <Rect x={x + 8} y={70 + (1 - k) * 24} width={w - 16} height={220} rx={16} fill={P.panel} />
                <Rect x={x + 8} y={70 + (1 - k) * 24} width={w - 16} height={8} rx={4} fill={col} />
                <Lines text={it.title[lang]} x={x + w / 2} y={118 + (1 - k) * 24} size={24} max={Math.floor(w / 13)} fill={col} />
                <Lines text={it.text[lang]} x={x + w / 2} y={208 + (1 - k) * 24} size={19} max={Math.floor(w / 10.5)} semi />
              </G>
            );
          })}
        </G>
      );
    }
  }
}

/** Faint blueprint drawing behind every board: Cezeri's gears and water-clock arcs. */
export function BlueprintBackdrop({ w, h, time = 0 }: { w: number; h: number; time?: number }) {
  const gear = (cx: number, cy: number, r: number, teeth: number, rot: number) => (
    <G opacity={0.5}>
      <Path d={gearPath(cx, cy, r, r * 0.86, teeth, rot)} fill="none" stroke="#24486A" strokeWidth={2} />
      <Circle cx={cx} cy={cy} r={r * 0.62} fill="none" stroke="#24486A" strokeWidth={1.5} />
      <Circle cx={cx} cy={cy} r={r * 0.16} fill="none" stroke="#24486A" strokeWidth={2} />
    </G>
  );
  return (
    <G>
      {gear(w * 0.94, h * 0.06, h * 0.34, 24, time * 0.12)}
      {gear(w * 0.03, h * 0.98, h * 0.42, 30, -time * 0.09)}
      <Ellipse cx={w / 2} cy={h * 1.18} rx={w * 0.62} ry={h * 0.42} fill="none" stroke="#24486A" strokeWidth={1.5} opacity={0.45} />
    </G>
  );
}

export function gearPath(cx: number, cy: number, ro: number, ri: number, teeth: number, rot = 0): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = rot + i * step;
    for (const [r, f] of [
      [ri, 0],
      [ro, 0.14],
      [ro, 0.42],
      [ri, 0.56],
    ] as const) {
      pts.push(`${(cx + r * Math.cos(a + f * step)).toFixed(1)} ${(cy + r * Math.sin(a + f * step)).toFixed(1)}`);
    }
  }
  return `M ${pts.join(' L ')} Z`;
}
