import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Rect, Text } from 'react-native-svg';

import { useClock } from '@/teachers/TeacherLive';
import { font } from '@/theme/tokens';
import { gearPath } from '@/visuals/Visual';

/** Cezerî's water clock as a progress gauge: each finished task raises the water and turns the gear. */
export function WaterClock({ value, label, size = 170 }: { value: number; label: string; size?: number }) {
  const uid = React.useId().replace(/[^\w-]/g, '');
  const time = useClock(16);
  const v = Math.max(0, Math.min(1, value));
  const top = 178 - v * 96;
  const drop = (time * 0.7) % 1;
  const wave = (k: number) => Math.sin(time * 2.2 + k) * 2.2;
  return (
    <Svg width={size} height={(size * 210) / 180} viewBox="0 0 180 210" accessibilityLabel={label}>
      <Defs>
        <ClipPath id={`vessel-${uid}`}>
          <Path d="M 42 74 L 42 170 Q 42 184 56 184 L 108 184 Q 122 184 122 170 L 122 74 Z" />
        </ClipPath>
      </Defs>
      {/* tank and spout */}
      <Path d="M 38 14 L 126 14 L 116 42 L 48 42 Z" fill="#D9A441" />
      <Ellipse cx={82} cy={14} rx={44} ry={6} fill="#F3CB74" />
      <Rect x={76} y={42} width={12} height={12} rx={3} fill="#D9A441" />
      {v < 1 && <Path d="M 82 0 C 86 6 88 8 88 11 A 6 6 0 0 1 76 11 C 76 8 78 6 82 0 Z" fill="#7FD6E8" opacity={1 - drop * 0.4} transform={`translate(0, ${56 + drop * drop * (top - 66)})`} />}
      {/* vessel */}
      <Path d="M 42 74 L 42 170 Q 42 184 56 184 L 108 184 Q 122 184 122 170 L 122 74" fill="rgba(255,255,255,0.07)" />
      <G clipPath={`url(#vessel-${uid})`}>
        <Path d={`M 38 ${top + wave(0)} Q 62 ${top - 4 + wave(1)} 82 ${top + wave(2)} T 126 ${top + wave(3)} L 126 190 L 38 190 Z`} fill="#3FA9C9" />
        <Path d={`M 38 ${top + 5 + wave(2)} Q 62 ${top + 1 + wave(3)} 82 ${top + 5 + wave(4)} T 126 ${top + 5 + wave(5)} L 126 190 L 38 190 Z`} fill="#2B8BB0" />
      </G>
      <Path d="M 42 74 L 42 170 Q 42 184 56 184 L 108 184 Q 122 184 122 170 L 122 74" fill="none" stroke="#F3CB74" strokeWidth={4} strokeLinecap="round" />
      {[0, 0.25, 0.5, 0.75, 1].map((k) => (
        <Line key={k} x1={112} x2={121} y1={178 - k * 96} y2={178 - k * 96} stroke="#F3CB74" strokeWidth={2} />
      ))}
      {/* float, rod and gear */}
      <Line x1={140} x2={140} y1={top - 30} y2={178} stroke="#F3CB74" strokeWidth={4} strokeLinecap="round" />
      <Line x1={118} x2={140} y1={top - 4} y2={top - 4} stroke="#F3CB74" strokeWidth={4} />
      <Path d={gearPath(156, 128, 19, 14, 12, v * 5 + time * 0.25)} fill="#D9A441" />
      <Circle cx={156} cy={128} r={6} fill="#0F2E4A" />
      <Rect x={30} y={190} width={140} height={10} rx={5} fill="#D9A441" />
      <Text x={82} y={150} textAnchor="middle" fontFamily={font.heavy} fontSize={26} fill="#FFFFFF">
        {label}
      </Text>
    </Svg>
  );
}
