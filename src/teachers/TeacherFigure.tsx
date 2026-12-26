import React from 'react';
import { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { TeacherId } from '@/content/types';
import { gearPath } from '@/visuals/Visual';

export type Mood = 'idle' | 'happy' | 'think' | 'listen';
export type FigureProps = {
  id: TeacherId;
  /** 0 closed … 1 open */
  mouth?: number;
  /** 0 open … 1 closed */
  blink?: number;
  /** -1 left … 1 right */
  look?: number;
  /** 0 resting … 1 pointing up at the board */
  arm?: number;
  /** seconds, drives gears and water */
  time?: number;
  mood?: Mood;
  /** Head and shoulders only */
  bust?: boolean;
};

export const FIGURE = { w: 300, h: 340 };

const SKIN: Record<TeacherId, { coat: string; coatDark: string; head: string; headDark: string; glow: string }> = {
  mizan: { coat: '#1F5C94', coatDark: '#143F68', head: '#F3E9D2', headDark: '#D9C79C', glow: '#FFD36B' },
  damla: { coat: '#12806B', coatDark: '#0B5748', head: '#D8F1EE', headDark: '#97CFC7', glow: '#8CF0DC' },
  divit: { coat: '#7A2340', coatDark: '#53162B', head: '#F6E5D6', headDark: '#DDBFA6', glow: '#FFC48A' },
  echo: { coat: '#56409A', coatDark: '#3A2A6E', head: '#E6E9F8', headDark: '#B3BAE0', glow: '#B9D7FF' },
};
const GOLD = '#D9A441';
const GOLD_L = '#F3CB74';
const DARK = '#0A2238';

/**
 * The teachers are modern descendants of Cezeri's automata: brass joints, a visible
 * gear train in the chest and one signature instrument each.
 */
export function TeacherFigure({ id, mouth = 0, blink = 0, look = 0, arm = 0, time = 0, mood = 'idle', bust }: FigureProps) {
  const s = SKIN[id];
  // Several figures can share a page (even hidden ones), so gradient ids must be unique.
  const uid = React.useId().replace(/[^\w-]/g, '');
  const tilt = mood === 'think' ? -5 : mood === 'listen' ? 5 : Math.sin(time * 1.1) * 1.6;
  const lx = look * 7;
  const eyeH = 26 * (1 - blink * 0.92) * (mood === 'happy' ? 0.82 : 1);
  const m = Math.max(0, Math.min(1, mouth));
  const handA = -0.35 - arm * 0.6 + Math.sin(time * 2.2) * 0.05 * (1 + arm);
  const elbow = { x: 244, y: 262 };
  const hand = { x: elbow.x + 62 * Math.cos(handA - 0.5), y: elbow.y + 62 * Math.sin(handA - 0.5) };

  return (
    <G>
      <Defs>
        <LinearGradient id={`coat-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={s.coat} />
          <Stop offset="1" stopColor={s.coatDark} />
        </LinearGradient>
        <LinearGradient id={`head-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={s.head} />
          <Stop offset="1" stopColor={s.headDark} />
        </LinearGradient>
      </Defs>

      {/* resting arm */}
      <Path d="M 70 236 Q 34 268 50 322" fill="none" stroke={s.coatDark} strokeWidth={30} strokeLinecap="round" />
      <Circle cx={50} cy={326} r={15} fill={GOLD} />
      {/* body */}
      <Path d="M 62 340 Q 56 226 112 212 L 188 212 Q 244 226 238 340 Z" fill={`url(#coat-${uid})`} />
      <Path d="M 118 212 L 150 250 L 182 212 Z" fill={s.head} />
      <Path d="M 112 212 L 150 258 L 150 340" fill="none" stroke={GOLD} strokeWidth={4} strokeLinejoin="round" />
      <Path d="M 188 212 L 150 258" fill="none" stroke={GOLD} strokeWidth={4} />
      {/* gear window */}
      <Circle cx={150} cy={298} r={31} fill={DARK} stroke={GOLD} strokeWidth={5} />
      <Path d={gearPath(143, 295, 17, 12.5, 10, time * 0.8)} fill={GOLD_L} />
      <Circle cx={143} cy={295} r={4.5} fill={DARK} />
      <Path d={gearPath(163, 310, 10, 7, 8, -time * 1.2)} fill={GOLD} />
      {/* active arm */}
      {!bust && (
        <G>
          <Path d={`M 226 236 Q ${elbow.x + 12} ${elbow.y - 6} ${elbow.x} ${elbow.y}`} fill="none" stroke={s.coat} strokeWidth={30} strokeLinecap="round" />
          <Line x1={elbow.x} y1={elbow.y} x2={hand.x} y2={hand.y} stroke={s.coat} strokeWidth={26} strokeLinecap="round" />
          <Circle cx={elbow.x} cy={elbow.y} r={9} fill={GOLD} />
          <Circle cx={hand.x} cy={hand.y} r={15} fill={GOLD} />
          <Line x1={hand.x} y1={hand.y} x2={hand.x + 24 * Math.cos(handA - 0.55)} y2={hand.y + 24 * Math.sin(handA - 0.55)} stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
        </G>
      )}
      {/* neck */}
      <Rect x={130} y={186} width={40} height={30} fill={DARK} />
      <Rect x={124} y={190} width={52} height={7} rx={3.5} fill={GOLD} />
      <Rect x={124} y={203} width={52} height={7} rx={3.5} fill={GOLD} />

      <G transform={`rotate(${tilt.toFixed(2)}, 150, 196)`}>
        <Headgear id={id} time={time} mouth={m} />
        {id === 'damla' ? (
          <Path d="M 150 26 C 172 62 224 86 224 134 C 224 176 192 196 150 196 C 108 196 76 176 76 134 C 76 86 128 62 150 26 Z" fill={`url(#head-${uid})`} stroke={GOLD} strokeWidth={4} />
        ) : id === 'echo' ? (
          <Circle cx={150} cy={124} r={74} fill={`url(#head-${uid})`} stroke={GOLD} strokeWidth={4} />
        ) : (
          <Rect x={78} y={62} width={144} height={134} rx={id === 'divit' ? 58 : 40} fill={`url(#head-${uid})`} stroke={GOLD} strokeWidth={4} />
        )}
        {id === 'damla' && <Path d={`M 116 68 Q 133 ${62 + Math.sin(time * 2) * 5} 150 68 T 184 68 Q 168 52 150 34 Q 132 52 116 68 Z`} fill="#3FB8A4" opacity={0.75} />}
        {/* face plate */}
        <Rect x={92} y={94} width={116} height={82} rx={32} fill={DARK} />
        <Rect x={92} y={94} width={116} height={30} rx={15} fill="#FFFFFF" opacity={0.06} />
        {/* eyes */}
        {[122, 178].map((x) => (
          <G key={x}>
            <Rect x={x - 10 + lx} y={122 - eyeH / 2} width={20} height={eyeH} rx={Math.min(10, eyeH / 2)} fill={s.glow} />
            {blink < 0.4 && <Circle cx={x + 3 + lx} cy={116} r={4} fill="#FFFFFF" />}
          </G>
        ))}
        {/* brows */}
        <Line x1={112 + lx} x2={132 + lx} y1={mood === 'think' ? 98 : 102} y2={mood === 'think' ? 104 : 100} stroke={s.glow} strokeWidth={4} strokeLinecap="round" />
        <Line x1={168 + lx} x2={188 + lx} y1={mood === 'think' ? 98 : 100} y2={mood === 'think' ? 94 : 102} stroke={s.glow} strokeWidth={4} strokeLinecap="round" />
        {/* mouth */}
        {m > 0.08 ? (
          <Ellipse cx={150 + lx * 0.6} cy={156} rx={15 - m * 3} ry={2.5 + m * 10} fill={s.glow} />
        ) : mood === 'think' ? (
          <Line x1={142 + lx} x2={158 + lx} y1={156} y2={156} stroke={s.glow} strokeWidth={5} strokeLinecap="round" />
        ) : (
          <Path d={`M ${134 + lx * 0.6} 151 Q ${150 + lx * 0.6} ${mood === 'happy' ? 171 : 165} ${166 + lx * 0.6} 151`} fill="none" stroke={s.glow} strokeWidth={5} strokeLinecap="round" />
        )}
        {id === 'divit' && (
          <G>
            <Path d="M 150 143 C 140 135 126 138 116 146 C 126 149 141 150 150 143 Z" fill={GOLD_L} />
            <Path d="M 150 143 C 160 135 174 138 184 146 C 174 149 159 150 150 143 Z" fill={GOLD_L} />
          </G>
        )}
      </G>
    </G>
  );
}

function Headgear({ id, time, mouth }: { id: TeacherId; time: number; mouth: number }) {
  if (id === 'mizan') {
    // a working balance: the letter of the law in arithmetic
    const a = Math.sin(time * 1.4) * 0.12;
    const p = (sg: number) => ({ x: 150 + sg * 78 * Math.cos(a), y: 26 + sg * 78 * Math.sin(a) });
    return (
      <G>
        <Path d="M 112 66 Q 150 32 188 66 Z" fill={GOLD} />
        <Rect x={146} y={18} width={8} height={36} fill={GOLD} />
        <Line x1={p(-1).x} y1={p(-1).y} x2={p(1).x} y2={p(1).y} stroke={GOLD_L} strokeWidth={6} strokeLinecap="round" />
        <Circle cx={150} cy={24} r={8} fill={DARK} stroke={GOLD_L} strokeWidth={4} />
        {[-1, 1].map((sg) => {
          const e = p(sg);
          return (
            <G key={sg}>
              <Line x1={e.x} y1={e.y} x2={e.x - 15} y2={e.y + 30} stroke={GOLD} strokeWidth={2} />
              <Line x1={e.x} y1={e.y} x2={e.x + 15} y2={e.y + 30} stroke={GOLD} strokeWidth={2} />
              <Path d={`M ${e.x - 19} ${e.y + 30} A 19 11 0 0 0 ${e.x + 19} ${e.y + 30} Z`} fill={GOLD_L} />
            </G>
          );
        })}
        <Circle cx={74} cy={130} r={12} fill={GOLD} />
        <Circle cx={226} cy={130} r={12} fill={GOLD} />
      </G>
    );
  }
  if (id === 'damla') {
    const y = 10 + ((time * 9) % 16);
    return (
      <G>
        <Path d={`M 150 ${y - 9} C 155 ${y - 2} 158 ${y + 1} 158 ${y + 5} A 8 8 0 0 1 142 ${y + 5} C 142 ${y + 1} 145 ${y - 2} 150 ${y - 9} Z`} fill="#63CDB0" opacity={1 - ((time * 9) % 16) / 20} />
        <Circle cx={74} cy={140} r={13} fill={GOLD} />
        <Circle cx={226} cy={140} r={13} fill={GOLD} />
      </G>
    );
  }
  if (id === 'divit') {
    const q = Math.sin(time * 1.6) * 4;
    return (
      <G>
        <G transform={`rotate(${(18 + q).toFixed(2)}, 176, 58)`}>
          <Path d="M 176 60 C 160 30 168 -4 190 -22 C 204 6 200 36 180 60 Z" fill={GOLD_L} />
          <Path d="M 178 60 C 178 34 182 8 190 -18" fill="none" stroke="#A87420" strokeWidth={3} />
        </G>
        <Path d="M 100 68 L 112 34 Q 150 22 188 34 L 200 68 Z" fill="#53162B" />
        <Rect x={98} y={58} width={104} height={12} rx={6} fill={GOLD} />
        <Circle cx={74} cy={130} r={12} fill={GOLD} />
        <Circle cx={226} cy={130} r={12} fill={GOLD} />
      </G>
    );
  }
  return (
    <G>
      <Path d="M 74 124 A 76 76 0 0 1 226 124" fill="none" stroke={GOLD} strokeWidth={9} />
      <Line x1={150} y1={50} x2={150} y2={26} stroke={GOLD} strokeWidth={5} />
      <Circle cx={150} cy={22} r={8} fill={GOLD_L} />
      {[0, 1].map((i) => (
        <G key={i} opacity={0.25 + mouth * 0.75 - i * 0.15}>
          <Path d={`M ${50 - i * 14} ${100 - i * 8} Q ${38 - i * 16} 124 ${50 - i * 14} ${148 + i * 8}`} fill="none" stroke="#B9D7FF" strokeWidth={5} strokeLinecap="round" />
          <Path d={`M ${250 + i * 14} ${100 - i * 8} Q ${262 + i * 16} 124 ${250 + i * 14} ${148 + i * 8}`} fill="none" stroke="#B9D7FF" strokeWidth={5} strokeLinecap="round" />
        </G>
      ))}
      <Rect x={60} y={98} width={24} height={52} rx={11} fill="#3A2A6E" stroke={GOLD} strokeWidth={4} />
      <Rect x={216} y={98} width={24} height={52} rx={11} fill="#3A2A6E" stroke={GOLD} strokeWidth={4} />
    </G>
  );
}
