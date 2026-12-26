import React from 'react';
import { Text, View } from 'react-native';

import { c, font } from '@/theme/tokens';

/** One hue, light to dark; the number is always written in the cell. */
const RAMP: [number, string, string][] = [[90, '#17517F', '#FFFFFF'], [80, '#2C73AB', '#FFFFFF'], [70, '#8DBBE0', c.deep], [60, '#BFD9EE', c.deep], [0, '#E8F1F8', c.deep]];

export function HeatCell({ value, width, strong }: { value: number | null; width: number; strong?: boolean }) {
  const [, bg, fg] = value === null ? [0, '#F1F1EC', c.muted] : RAMP.find(([min]) => value >= min)!;
  return (
    <View style={{ width, height: 38, borderRadius: 7, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: strong ? font.heavy : font.semi, fontSize: 14, color: fg }}>{value ?? '–'}</Text>
    </View>
  );
}
