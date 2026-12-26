import React from 'react';
import { Image, Text, View } from 'react-native';
import Svg from 'react-native-svg';

import { MarkShape } from '@/brand';
import { c, font } from '@/theme/tokens';
import { BlueprintBackdrop } from '@/visuals/Visual';

import { useClock } from '@/teachers/TeacherLive';

/** Optional official logo for private presentations. The file is git-ignored; see README. */
let school: number | null = null;
try {
  school = require('../../assets/brand-private/school-logo.png');
} catch {
  school = null;
}

export const Mark = ({ size = 36, onLight }: { size?: number; onLight?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <MarkShape ring={onLight ? c.navy : c.white} />
  </Svg>
);
export const Logo = ({ size = 36, onLight, compact }: { size?: number; onLight?: boolean; compact?: boolean }) => (
  <View accessible accessibilityLabel="Cezeri AI" style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.28 }}>
    <Mark size={size} onLight={onLight} />
    {!compact && <Text style={{ fontFamily: font.heavy, fontSize: size * 0.62, letterSpacing: -0.3, color: onLight ? c.deep : c.white }}>Cezeri AI</Text>}
    {!compact && school !== null && <Image source={school} accessibilityLabel="Cezeri Bilim ve Teknoloji Okulları" resizeMode="contain" style={{ height: size, width: size * 2.53, marginLeft: size * 0.3 }} />}
  </View>
);

/** Navy surface with slowly turning blueprint gears. */
export function Blueprint({ children, style, animate = true }: { children?: React.ReactNode; style?: object; animate?: boolean }) {
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const time = useClock(12, animate);
  return (
    <View onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })} style={[{ backgroundColor: c.navy, overflow: 'hidden' }, style]}>
      {box.w > 0 && (
        <Svg width={box.w} height={box.h} style={{ position: 'absolute' }} pointerEvents="none">
          <BlueprintBackdrop w={box.w} h={box.h} time={time} />
        </Svg>
      )}
      {children}
    </View>
  );
}
