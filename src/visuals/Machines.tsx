import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import { useClock } from '@/teachers/clock';

import { clamp, gearPath, seg } from './Visual';

/**
 * Original drawings after the machines in Cezerî's book of 1206, in the colours of the app.
 * They are simplified for a small screen and are not copies of the manuscript pictures.
 */
const g = { hi: '#F6D588', main: '#E8B240', mid: '#D1A14A', low: '#9A6E24', wine: '#8A2B46', wineLow: '#6E1F35', cream: '#F7F5ED', skin: '#D8A57A', night: '#0B2742', water: '#3FA9C9', waterHi: '#8ADBEB', waterLow: '#24789C', line: '#24486A' };
type Props = { size: number; label: string };
const swing = (t: number, speed: number, by: number, shift = 0) => Math.sin(t * speed + shift) * by;
/** Rotation around a point, for Android and iOS alike. */
const turn = (deg: number, x: number, y: number) => `rotate(${deg.toFixed(2)}, ${x}, ${y})`;

/** A small seated figure; arms and instruments are drawn by the caller. */
function Person({ x, y, robe, hat }: { x: number; y: number; robe: string; hat: string }) {
  return (
    <G>
      <Path d={`M ${x - 19} ${y + 42} C ${x - 20} ${y + 16} ${x - 12} ${y + 9} ${x} ${y + 9} C ${x + 12} ${y + 9} ${x + 20} ${y + 16} ${x + 19} ${y + 42} Z`} fill={robe} />
      <Path d={`M ${x - 5} ${y + 10} L ${x} ${y + 20} L ${x + 5} ${y + 10} Z`} fill={g.cream} />
      <Circle cx={x} cy={y} r={11} fill={g.skin} />
      <Path d={`M ${x - 13} ${y - 3} C ${x - 14} ${y - 19} ${x + 14} ${y - 19} ${x + 13} ${y - 3} C ${x + 5} ${y - 8} ${x - 5} ${y - 8} ${x - 13} ${y - 3} Z`} fill={hat} />
      <Circle cx={x} cy={y - 13} r={2.6} fill={g.main} />
      <Circle cx={x - 4} cy={y + 1} r={1.4} fill={g.night} />
      <Circle cx={x + 4} cy={y + 1} r={1.4} fill={g.night} />
    </G>
  );
}

const hide = { base: '#7C99B3', hi: '#93AEC5', low: '#5A7894', deep: '#46627D' };
/** The elephant clock: every few seconds the falcon lets a ball go, the serpent lowers it into the vase and the rider strikes. */
export function ElephantClock({ size, label }: Props) {
  const time = useClock(24);
  const k = (time % 3.2) / 3.2;
  const fall = seg(k, 0.06, 0.2) ** 2;
  const dip = seg(k, 0.2, 0.42) * (1 - seg(k, 0.62, 0.8));
  const drop = seg(k, 0.42, 0.52);
  const hit = seg(k, 0.52, 0.58) * (1 - seg(k, 0.58, 0.72));
  const serpent = -dip * 44;
  const a = ((180 - serpent) * Math.PI) / 180;
  // The ball rides in the serpent's mouth while it bends down.
  const mouth = { x: 136 - 47 * Math.cos(Math.PI - a + 0.32), y: 172 - 47 * Math.sin(Math.PI - a + 0.32) };
  const ball = k < 0.2 ? { x: 91, y: 116 + fall * 36 } : k < 0.42 ? mouth : { x: mouth.x + (92 - mouth.x) * drop, y: mouth.y + (214 - mouth.y) * drop };
  const hours = Math.floor((time * 0.9) % 8);
  return (
    <Svg width={size} height={size * 1.04} viewBox="0 0 400 416" accessibilityLabel={label}>
      <Ellipse cx={204} cy={398} rx={164} ry={13} fill={g.night} opacity={0.6} />
      {/* far legs and tail */}
      <Path d="M 92 282 C 78 296 76 318 80 338" stroke={hide.low} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Circle cx={80} cy={341} r={6} fill={hide.deep} />
      <Rect x={146} y={318} width={36} height={78} rx={12} fill={hide.deep} />
      <Rect x={258} y={318} width={34} height={78} rx={12} fill={hide.deep} />
      {/* body, near legs, head */}
      <Path d="M 86 300 C 82 246 126 226 190 226 C 246 226 290 238 294 290 C 296 334 282 356 250 356 L 122 356 C 96 356 86 332 86 300 Z" fill={hide.base} />
      <Rect x={102} y={312} width={42} height={86} rx={14} fill={hide.base} />
      <Rect x={220} y={312} width={42} height={86} rx={14} fill={hide.base} />
      {[108, 121, 134, 226, 239, 252].map((x) => <Path key={x} d={`M ${x - 5} 397 A 5.5 7 0 0 1 ${x + 6} 397 Z`} fill={g.cream} opacity={0.85} />)}
      <G transform={turn(swing(time, 1.6, 2), 330, 280)}>
        <Path d="M 326 238 C 364 246 368 292 361 326 C 357 346 362 354 373 350 C 383 347 388 356 380 363 C 364 376 340 368 338 338 C 337 314 338 302 320 298 Z" fill={hide.low} />
        {[306, 320, 334].map((y) => <Path key={y} d={`M 341 ${y} Q 350 ${y + 5} 360 ${y}`} stroke={hide.deep} strokeWidth={2} fill="none" />)}
      </G>
      <Circle cx={306} cy={266} r={45} fill={hide.hi} />
      <Path d="M 326 294 C 336 308 350 311 363 303 C 356 320 334 321 319 304 Z" fill={g.cream} />
      <Circle cx={325} cy={258} r={5} fill={g.night} />
      <Circle cx={326.5} cy={256.5} r={1.6} fill="#FFFFFF" />
      <Path d="M 300 226 Q 314 218 330 230 L 326 242 Q 312 234 302 240 Z" fill={g.main} />
      <Circle cx={316} cy={236} r={4} fill={g.wine} />
      <G transform={turn(swing(time, 1.6, 4), 288, 244)}>
        <Path d="M 286 236 C 256 230 240 262 250 294 C 257 314 280 310 292 292 C 303 274 304 242 286 236 Z" fill={hide.low} />
        <Path d="M 282 246 C 262 244 252 266 259 288 C 264 300 278 296 286 284 C 294 270 294 250 282 246 Z" fill="#B98795" opacity={0.75} />
      </G>
      {/* cloth */}
      <Path d="M 124 231 C 160 222 218 222 250 232 L 252 322 Q 188 338 120 322 Z" fill={g.wine} />
      <Path d="M 121 306 Q 188 322 252 306 L 252 322 Q 188 338 120 322 Z" fill={g.main} />
      {[142, 166, 190, 214, 236].map((x) => <Circle key={x} cx={x} cy={319} r={3} fill={g.wineLow} />)}
      <Path d={gearPath(188, 270, 24, 19, 12, time * 0.5)} fill={g.main} />
      <Circle cx={188} cy={270} r={11} fill={g.wine} />
      <Path d="M 188 262 C 192 268 194 270 194 273 A 6 6 0 0 1 182 273 C 182 270 184 268 188 262 Z" fill={g.hi} />
      {/* castle on its back */}
      <Rect x={144} y={122} width={88} height={92} fill={g.night} />
      <Path d="M 144 146 Q 188 106 232 146 L 232 122 L 144 122 Z" fill={g.wineLow} />
      <Person x={188} y={166} robe="#12866F" hat={g.cream} />
      <G transform={turn(swing(time, 0.9, 26), 188, 190)}><Line x1={188} y1={190} x2={218} y2={182} stroke={g.hi} strokeWidth={3} strokeLinecap="round" /></G>
      {[136, 230].map((x) => (
        <G key={x}>
          <Rect x={x} y={118} width={11} height={98} fill={g.main} />
          <Rect x={x} y={118} width={4} height={98} fill={g.hi} />
          <Rect x={x - 3} y={160} width={17} height={6} rx={3} fill={g.low} />
        </G>
      ))}
      <Rect x={120} y={210} width={136} height={16} rx={6} fill={g.mid} />
      <Rect x={120} y={210} width={136} height={5} rx={2.5} fill={g.hi} />
      <Path d="M 118 122 L 260 122 L 248 104 L 130 104 Z" fill={g.main} />
      <Path d="M 118 122 L 260 122 L 258 117 L 121 117 Z" fill={g.low} />
      {/* dome with the hour holes, and the phoenix that turns on top */}
      <Path d="M 142 104 C 138 54 238 54 234 104 Z" fill={g.cream} />
      <Path d="M 156 104 C 156 72 220 72 220 104 Z" fill={g.night} />
      {Array.from({ length: 8 }, (_, i) => {
        const q = Math.PI * (1 - (i + 0.5) / 8);
        return <Circle key={i} cx={188 + 38 * Math.cos(q)} cy={103 - 29 * Math.sin(q)} r={2.8} fill={i <= hours ? g.main : '#C9CFD3'} />;
      })}
      <Path d={gearPath(188, 104, 20, 15, 14, -time * 0.7)} fill={g.main} />
      <Rect x={130} y={102} width={118} height={6} fill={g.hi} />
      <Line x1={188} x2={188} y1={67} y2={46} stroke={g.main} strokeWidth={4} />
      <G transform={`translate(188, 34) scale(${Math.cos(time * 0.8).toFixed(3)}, 1)`}>
        <Path d="M -20 -6 C -12 -14 -4 -6 2 -4 C 6 -14 14 -15 17 -9 L 24 -6 L 16 -3 C 14 8 4 13 -4 11 C -12 10 -14 2 -26 6 C -24 0 -22 -2 -20 -6 Z" fill={g.hi} />
        <Path d="M -10 0 C -2 -4 4 0 6 4 C 0 8 -6 6 -10 0 Z" fill={g.low} />
      </G>
      {/* falcon, ball, serpents, vase */}
      {[-1, 1].map((d) => (
        <G key={d} transform={`translate(${d < 0 ? 116 : 262}, 106) scale(${d}, 1)`}>
          <Path d="M -10 8 C -10 -8 2 -14 12 -9 C 19 -6 22 0 25 5 L 16 3 C 12 12 2 16 -10 14 Z" fill={g.main} />
          <Circle cx={11} cy={-3} r={2} fill={g.night} />
        </G>
      ))}
      <Path d="M 128 262 Q 100 278 92 250" stroke={g.low} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Rect x={70} y={248} width={58} height={7} rx={3.5} fill={g.mid} />
      <Path d="M 80 222 C 72 238 76 250 92 250 C 108 250 112 238 104 222 Z" fill={g.main} />
      <Ellipse cx={92} cy={221} rx={14} ry={4} fill={g.low} />
      <Circle cx={ball.x} cy={ball.y} r={6.5} fill={g.hi} opacity={k > 0.52 ? 0 : 1} />
      <G transform={turn(serpent, 136, 172)}>
        <Path d="M 138 172 C 124 188 108 184 110 170 C 112 158 104 152 92 156" stroke={g.water} strokeWidth={10} fill="none" strokeLinecap="round" />
        <Path d="M 138 172 C 124 188 108 184 110 170 C 112 158 104 152 92 156" stroke={g.waterHi} strokeWidth={3} strokeDasharray="4 6" fill="none" />
        <Path d="M 100 146 C 90 142 80 146 76 152 L 90 158 L 78 164 C 86 170 98 168 102 160 Z" fill={g.water} />
        <Circle cx={92} cy={150} r={2} fill={g.night} />
      </G>
      <Path d="M 240 172 C 254 188 268 182 264 168 C 262 158 268 152 276 156" stroke={g.water} strokeWidth={9} fill="none" strokeLinecap="round" />
      <Path d="M 270 148 C 278 144 286 148 289 153 L 278 158 L 287 163 C 280 168 272 166 269 160 Z" fill={g.water} />
      <Circle cx={277} cy={152} r={1.8} fill={g.night} />
      {/* rider with the mallet */}
      <Person x={296} y={186} robe={g.cream} hat={g.wine} />
      <Path d="M 282 206 Q 296 214 310 206" stroke={g.main} strokeWidth={4} fill="none" />
      <G transform={turn(-34 + hit * 62, 306, 206)}>
        <Line x1={306} y1={206} x2={334} y2={196} stroke={g.skin} strokeWidth={7} strokeLinecap="round" />
        <Line x1={332} y1={204} x2={336} y2={178} stroke={g.low} strokeWidth={4} strokeLinecap="round" />
        <Rect x={325} y={168} width={22} height={13} rx={4} fill={g.main} />
      </G>
      {hit > 0.5 && [0, 1, 2].map((i) => <Line key={i} x1={352 + i * 5} y1={210 - i * 9} x2={362 + i * 6} y2={205 - i * 13} stroke={g.hi} strokeWidth={3} strokeLinecap="round" />)}
    </Svg>
  );
}

/** The boat with four musicians. Their robes carry the colours of the four AI teachers' subjects. */
export function MusicBoat({ size, label }: Props) {
  const time = useClock(24);
  const beat = (i: number) => Math.abs(Math.sin(time * 3.1 + i * 0.8));
  const wave = (y: number, by: number, shift: number) => {
    const off = ((time * 14 + shift) % 80) - 100;
    let d = `M ${off.toFixed(1)} ${y}`;
    for (let i = 0; i < 7; i++) d += ` q 20 ${-by} 40 0 q 20 ${by} 40 0`;
    return `${d} V 340 H ${off.toFixed(1)} Z`;
  };
  const uid = React.useId().replace(/[^\w-]/g, '');
  const robes = ['#2F7FC1', '#1C9A81', '#B23A55', '#8566C2'];
  return (
    <Svg width={size} height={size * 0.82} viewBox="0 0 400 328" accessibilityLabel={label}>
      <Defs><ClipPath id={`lake-${uid}`}><Path d="M 12 236 L 388 236 C 396 276 330 322 200 322 C 70 322 4 276 12 236 Z" /></ClipPath></Defs>
      <Path d={gearPath(200, 142, 132, 120, 36, time * 0.08)} fill="none" stroke={g.line} strokeWidth={2.5} />
      <Circle cx={200} cy={142} r={104} fill="#153D60" />
      <G clipPath={`url(#lake-${uid})`}><Path d={wave(248, 6, 0)} fill={g.waterLow} /></G>
      <G transform={`translate(0, ${swing(time, 1.5, 3).toFixed(2)}) ${turn(swing(time, 1.1, 1.6), 200, 250)}`}>
        {/* canopy */}
        <Rect x={86} y={92} width={6} height={130} fill={g.mid} />
        <Rect x={308} y={92} width={6} height={130} fill={g.mid} />
        <Path d="M 66 100 Q 200 26 334 100 Q 200 74 66 100 Z" fill={g.wine} />
        <Path d="M 66 100 Q 200 74 334 100 L 334 108 Q 200 82 66 108 Z" fill={g.main} />
        {Array.from({ length: 9 }, (_, i) => <Circle key={i} cx={84 + i * 29} cy={105 - Math.sin((i / 8) * Math.PI) * 13} r={4} fill={g.hi} />)}
        <Path d="M 200 63 L 200 40" stroke={g.main} strokeWidth={3} />
        <Path d={`M 200 40 Q ${218 + swing(time, 4, 3)} ${36} 232 46 Q 216 48 200 54 Z`} fill={g.main} />
        {/* the band: drum, harp, flute, tambourine */}
        {robes.map((r, i) => <G key={r} transform={`translate(0, ${(-beat(i) * 2.4).toFixed(2)})`}><Person x={122 + i * 52} y={164} robe={r} hat={i % 2 ? g.main : g.cream} /></G>)}
        <Ellipse cx={122} cy={205} rx={17} ry={6} fill={g.cream} />
        <Path d="M 105 205 L 109 226 L 135 226 L 139 205 Q 122 214 105 205 Z" fill={g.mid} />
        <G transform={turn(-beat(0) * 26, 108, 188)}><Line x1={108} y1={188} x2={118} y2={202} stroke={g.skin} strokeWidth={5} strokeLinecap="round" /></G>
        <G transform={turn(beat(2) * 26, 136, 188)}><Line x1={136} y1={188} x2={126} y2={202} stroke={g.skin} strokeWidth={5} strokeLinecap="round" /></G>
        <Path d="M 160 214 C 158 188 160 176 182 172 C 194 172 196 182 190 188 L 166 218 Z" fill="none" stroke={g.main} strokeWidth={5} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => <Line key={i} x1={166 + i * 6 + swing(time, 16, 0.7, i)} y1={181 - i * 2} x2={165 + i * 5} y2={211 - i * 6} stroke={g.cream} strokeWidth={1.4} />)}
        <Line x1={176} y1={194} x2={184 + swing(time, 3.1, 4)} y2={190} stroke={g.skin} strokeWidth={5} strokeLinecap="round" />
        <Line x1={228} y1={173} x2={254} y2={190} stroke={g.hi} strokeWidth={5} strokeLinecap="round" />
        <Line x1={214} y1={192} x2={238} y2={180} stroke={g.skin} strokeWidth={5} strokeLinecap="round" />
        <Line x1={240} y1={196} x2={249} y2={187 + beat(1) * 2} stroke={g.skin} strokeWidth={5} strokeLinecap="round" />
        <G transform={turn(swing(time, 6.2, 9), 294, 186)}>
          <Line x1={284} y1={198} x2={298} y2={180} stroke={g.skin} strokeWidth={5} strokeLinecap="round" />
          <Circle cx={302} cy={172} r={13} fill={g.cream} stroke={g.main} strokeWidth={4} />
          {[0, 1.6, 3.1, 4.7].map((q) => <Circle key={q} cx={302 + 13 * Math.cos(q)} cy={172 + 13 * Math.sin(q)} r={2.6} fill={g.low} />)}
        </G>
        {/* hull with a bird's head at the bow */}
        <Path d="M 336 216 C 362 214 368 190 360 172 C 356 160 368 150 378 158 L 390 164 L 378 168 C 386 200 378 236 338 250 Z" fill={g.main} />
        <Circle cx={373} cy={161} r={2.2} fill={g.night} />
        <Path d="M 40 196 C 34 216 48 224 66 220 L 70 240 C 40 240 22 222 40 196 Z" fill={g.main} />
        <Path d="M 48 218 L 356 218 C 350 252 318 272 200 272 C 84 272 56 252 48 218 Z" fill="#7A4A21" />
        <Path d="M 48 218 L 356 218 L 354 229 L 51 229 Z" fill={g.main} />
        {Array.from({ length: 9 }, (_, i) => <Path key={i} d={`M ${76 + i * 31} 234 l 8 8 l -8 8 l -8 -8 Z`} fill={g.mid} opacity={0.85} />)}
      </G>
      <G clipPath={`url(#lake-${uid})`}>
        <Path d={wave(264, 7, 30)} fill={g.water} />
        <Path d={wave(284, 6, 60)} fill={g.waterLow} opacity={0.75} />
      </G>
      {[0, 1, 2].map((i) => {
        const q = (time * 0.28 + i / 3) % 1;
        const x = 130 + i * 66 + Math.sin(q * 6 + i) * 9;
        const y = 92 - q * 66;
        return (
          <G key={i} opacity={Math.sin(q * Math.PI)}>
            <Ellipse cx={x} cy={y} rx={5} ry={4} fill={g.hi} />
            <Path d={`M ${x + 4} ${y} L ${x + 4} ${y - 17} Q ${x + 11} ${y - 14} ${x + 12} ${y - 8}`} stroke={g.hi} strokeWidth={2.4} fill="none" />
          </G>
        );
      })}
    </Svg>
  );
}

/** The castle water clock: twelve windows light up one by one, the sun travels over the zodiac and water marks the time. */
export function CastleClock({ size, label }: Props) {
  const time = useClock(20);
  const k = (time % 9) / 9;
  const lit = 1 + Math.floor(clamp(k * 1.15) * 11.99);
  const sun = Math.PI * (1 - clamp(k * 1.05));
  const top = 318 - clamp(k * 1.1) * 62;
  const step = (time * 1.33) % 1;
  const uid = React.useId().replace(/[^\w-]/g, '');
  return (
    <Svg width={size} height={size * 0.92} viewBox="0 0 400 368" accessibilityLabel={label}>
      <Defs><ClipPath id={`tank-${uid}`}><Path d="M 166 238 L 234 238 L 234 318 Q 234 326 226 326 L 174 326 Q 166 326 166 318 Z" /></ClipPath></Defs>
      <Ellipse cx={200} cy={348} rx={176} ry={12} fill={g.night} opacity={0.6} />
      {/* towers and wall */}
      {[36, 306].map((x) => (
        <G key={x}>
          <Path d={`M ${x} 122 L ${x + 58} 122 L ${x + 58} 346 L ${x} 346 Z`} fill="#C99A45" />
          <Path d={`M ${x} 122 L ${x + 14} 122 L ${x + 14} 346 L ${x} 346 Z`} fill={g.hi} opacity={0.5} />
          <Path d={`M ${x - 6} 122 C ${x - 4} 82 ${x + 24} 80 ${x + 29} 54 C ${x + 34} 80 ${x + 62} 82 ${x + 64} 122 Z`} fill={g.wine} />
          <Path d={`M ${x - 8} 118 h 74 v 9 h -74 Z`} fill={g.main} />
          <Circle cx={x + 29} cy={52} r={5} fill={g.hi} />
          <Path d={`M ${x + 18} 190 v -20 a 11 12 0 0 1 22 0 v 20 Z`} fill={g.night} />
        </G>
      ))}
      <Rect x={84} y={126} width={232} height={220} fill="#E0BC73" />
      {[166, 206, 246, 286].map((y) => <Line key={y} x1={84} x2={316} y1={y} y2={y} stroke="#C99A45" strokeWidth={1.4} />)}
      {/* zodiac arch with the travelling sun */}
      <Path d="M 96 128 A 104 104 0 0 1 304 128 Z" fill={g.night} />
      <Path d="M 96 128 A 104 104 0 0 1 304 128" fill="none" stroke={g.main} strokeWidth={8} />
      <G>
        {Array.from({ length: 6 }, (_, i) => {
          const q = Math.PI * (1 - (i + 0.5) / 6);
          return <Circle key={i} cx={200 + 50 * Math.cos(q)} cy={126 - 50 * Math.sin(q)} r={6} fill="none" stroke="#5C86A8" strokeWidth={2} />;
        })}
        {[0.3, 0.9, 1.5, 2.2, 2.8].map((q) => <Circle key={q} cx={200 + 90 * Math.cos(q)} cy={126 - 90 * Math.sin(q)} r={1.8} fill={g.cream} />)}
        <Path d={gearPath(200 + 74 * Math.cos(sun), 124 - 74 * Math.sin(sun), 14, 10, 10, time)} fill={g.main} />
        <Circle cx={200 + 74 * Math.cos(sun)} cy={124 - 74 * Math.sin(sun)} r={7} fill={g.hi} />
        <Path d="M 172 128 A 28 28 0 0 1 228 128 Z" fill={g.main} />
      </G>
      <Rect x={78} y={124} width={244} height={11} rx={4} fill={g.main} />
      {/* twelve windows, one for every hour */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = 94 + i * 18.2;
        const on = i < lit;
        return <Path key={i} d={`M ${x} 176 v -18 a 6 7 0 0 1 12 0 v 18 Z`} fill={on ? g.wine : '#9C7430'} stroke={on ? g.cream : 'none'} strokeWidth={1.2} />;
      })}
      {/* falcons let a ball fall into each vase */}
      {[116, 284].map((x, i) => (
        <G key={x}>
          <G transform={`translate(${x}, 218) scale(${i ? -1 : 1}, 1)`}>
            <Path d="M -16 -6 C -12 -18 4 -18 10 -10 L 18 -7 L 10 -3 C 6 8 -8 12 -22 10 C -18 4 -16 0 -16 -6 Z" fill={g.wineLow} />
            <Circle cx={5} cy={-9} r={1.8} fill={g.hi} />
          </G>
          <Circle cx={x + (i ? -18 : 18)} cy={216 + step * step * 84} r={5} fill={g.wine} opacity={step > 0.92 ? 0 : 1} />
          <Path d={`M ${x + (i ? -34 : 2)} 300 h 32 c 6 18 2 34 -16 34 c -18 0 -22 -16 -16 -34 Z`} fill={g.wine} />
          <Path d={`M ${x + (i ? -36 : 0)} 296 h 36 v 7 h -36 Z`} fill={g.cream} />
        </G>
      ))}
      {/* the tank in the gate */}
      <Path d="M 156 346 L 156 236 A 44 44 0 0 1 244 236 L 244 346 Z" fill={g.night} />
      <Path d="M 156 346 L 156 236 A 44 44 0 0 1 244 236 L 244 346" fill="none" stroke={g.low} strokeWidth={4} />
      <G clipPath={`url(#tank-${uid})`}>
        <Path d={`M 160 ${top} q 20 ${swing(time, 2.4, 4)} 40 0 t 40 0 V 330 H 160 Z`} fill={g.water} />
        <Path d={`M 160 ${top + 7} q 20 ${swing(time, 2.4, 4, 2)} 40 0 t 40 0 V 330 H 160 Z`} fill={g.waterLow} />
      </G>
      <Path d="M 166 238 L 166 318 Q 166 326 174 326 L 226 326 Q 234 326 234 318 L 234 238" fill="none" stroke={g.hi} strokeWidth={4} strokeLinecap="round" />
      <Path d={`M 200 ${208 + step * step * (top - 214)} c 5 8 7 10 7 13 a 7 7 0 0 1 -14 0 c 0 -3 2 -5 7 -13 Z`} fill={g.waterHi} />
      <Rect x={190} y={196} width={20} height={12} rx={4} fill={g.main} />
      {/* steps in front */}
      <Rect x={26} y={342} width={348} height={9} rx={4} fill={g.main} />
    </Svg>
  );
}

/** Water-raising machine: one stream turns four wheels, and together they lift the water. `faces` are the colours of the wheels. */
export function WaterWorks({ size, label, faces }: Props & { faces: [string, string, string, string] }) {
  const time = useClock(24);
  const rot = time * 0.45;
  const teeth = 18;
  const half = Math.PI / teeth;
  const wheels = [[188, 88], [304, 88], [188, 204], [304, 204]] as const;
  const lift = (time * 26) % 46;
  const uid = React.useId().replace(/[^\w-]/g, '');
  const bucket = (x: number, y: number, full: boolean, i: number) => (
    <G key={`${x}-${i}`}>
      <Path d={full ? `M ${x - 13} ${y} h 26 l -4 19 h -18 Z` : `M ${x - 9} ${y} h 18 l 4 19 h -26 Z`} fill={g.main} />
      {full && <Path d={`M ${x - 13} ${y} h 26 l -1 5 h -24 Z`} fill={g.waterHi} />}
    </G>
  );
  return (
    <Svg width={size} height={size * 0.92} viewBox="0 0 400 368" accessibilityLabel={label}>
      <Defs>
        <ClipPath id={`shaft-${uid}`}><Rect x={18} y={62} width={92} height={256} /></ClipPath>
        <ClipPath id={`pool-${uid}`}><Rect x={14} y={296} width={372} height={58} rx={14} /></ClipPath>
      </Defs>
      <Rect x={14} y={296} width={372} height={58} rx={14} fill={g.night} />
      {/* bucket chain */}
      <Rect x={16} y={40} width={8} height={300} fill={g.low} />
      <Rect x={104} y={40} width={8} height={300} fill={g.low} />
      <Line x1={42} x2={42} y1={50} y2={330} stroke={g.cream} strokeWidth={2.5} strokeDasharray="7 5" />
      <Line x1={86} x2={86} y1={50} y2={330} stroke={g.cream} strokeWidth={2.5} strokeDasharray="7 5" />
      <G clipPath={`url(#shaft-${uid})`}>
        {Array.from({ length: 8 }, (_, i) => bucket(42, 340 - i * 46 - lift, true, i))}
        {Array.from({ length: 8 }, (_, i) => bucket(86, 6 + i * 46 + lift, false, i))}
      </G>
      <Path d={gearPath(64, 52, 34, 28, 14, rot * 1.3)} fill={g.mid} />
      <Circle cx={64} cy={52} r={17} fill={g.night} />
      <Circle cx={64} cy={52} r={7} fill={g.main} />
      {/* channel and falling water */}
      <Path d="M 96 24 L 372 24 L 372 34 L 96 34 Z" fill={g.main} />
      <Path d={`M 100 24 L 100 ${17 + swing(time, 5, 1.5)} Q 236 ${12 + swing(time, 4, 2)} 368 18 L 368 24 Z`} fill={g.waterHi} />
      <Path d="M 368 18 C 386 18 386 34 386 50 L 386 300 L 372 300 L 372 40 C 372 28 372 24 366 24 Z" fill={g.water} />
      {[0, 1, 2, 3, 4].map((i) => <Path key={i} d={`M 379 ${44 + ((time * 130 + i * 52) % 254)} v 14`} stroke={g.waterHi} strokeWidth={3} strokeLinecap="round" />)}
      {/* four wheels in mesh */}
      <Path d="M 124 262 L 368 262 L 368 272 L 124 272 Z" fill={g.low} />
      {wheels.map(([x, y], i) => {
        const flip = i === 1 || i === 2;
        return (
          <G key={i}>
            <Path d={gearPath(x, y, 63, 53, teeth, flip ? -rot + half * 0.72 : rot)} fill={g.main} />
            <Circle cx={x} cy={y} r={47} fill={g.low} />
            <Circle cx={x} cy={y} r={43} fill={faces[i]} />
            <Circle cx={x} cy={y} r={43} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
          </G>
        );
      })}
      {/* paddle wheel in the pool */}
      <G>
        {Array.from({ length: 10 }, (_, i) => {
          const q = -rot * 1.6 + (i * Math.PI) / 5;
          return <Line key={i} x1={246} y1={304} x2={246 + 42 * Math.cos(q)} y2={304 + 42 * Math.sin(q)} stroke={g.mid} strokeWidth={9} strokeLinecap="round" />;
        })}
        <Circle cx={246} cy={304} r={27} fill="none" stroke={g.hi} strokeWidth={4} />
        <Circle cx={246} cy={304} r={9} fill={g.main} />
      </G>
      <G clipPath={`url(#pool-${uid})`}>
        <Path d={`M 10 318 q 24 ${swing(time, 3, 7)} 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0 V 370 H 10 Z`} fill={g.water} opacity={0.92} />
        <Path d={`M 10 332 q 24 ${swing(time, 3, 6, 1.6)} 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0 t 48 0 V 370 H 10 Z`} fill={g.waterLow} />
      </G>
    </Svg>
  );
}
/** Centres of the four wheels as shares of the drawing, for icons laid over them. */
export const WHEELS = [[188, 88], [304, 88], [188, 204], [304, 204]].map(([x, y]) => ({ x: x / 400, y: y / 368 }));
