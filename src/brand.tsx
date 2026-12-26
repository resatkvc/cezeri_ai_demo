import React from 'react';
import { Circle, G, Path } from 'react-native-svg';

import { gearPath } from '@/visuals/Visual';

export const APP = { name: 'Cezeri AI', display: 'v.01', version: '0.1.0' };

/**
 * Temporary demo mark (not the school's official logo): a "C" cut from a gear,
 * holding one drop of Cezeri's water clock. viewBox 0 0 100 100.
 */
export function MarkShape({ ring = '#FFFFFF', drop = '#E8B240', rot = 0, fill = 1 }: { ring?: string; drop?: string; rot?: number; fill?: number }) {
  return (
    <G>
      <G transform={`rotate(${rot}, 50, 50)`}>
        <Path d={`${cGear()}`} fill={ring} />
      </G>
      <G opacity={fill}>
        <Path d="M 54 24 C 62 38 71 46 71 57 A 17 17 0 0 1 37 57 C 37 46 46 38 54 24 Z" fill={drop} />
        <Circle cx={48} cy={59} r={4} fill="#FFFFFF" opacity={0.75} />
      </G>
    </G>
  );
}

/** Gear ring with a wedge removed on the right side so it reads as a C. */
function cGear() {
  const teeth = 16;
  const step = (Math.PI * 2) / teeth;
  const out: string[] = [];
  const pt = (r: number, a: number) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  const a0 = 0.62;
  const a1 = Math.PI * 2 - 0.62;
  for (let a = a0; a < a1 - step * 0.4; a += step) {
    out.push(pt(42, a), pt(48, a + step * 0.12), pt(48, Math.min(a1, a + step * 0.48)), pt(42, Math.min(a1, a + step * 0.6)));
  }
  out.push(pt(42, a1));
  const inner: string[] = [];
  for (let a = a1; a >= a0; a -= 0.12) inner.push(pt(31, a));
  inner.push(pt(31, a0));
  return `M ${out.join(' L ')} L ${inner.join(' L ')} Z`;
}

export { gearPath };
