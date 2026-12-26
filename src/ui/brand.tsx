import { Image as Photo } from 'expo-image';
import React from 'react';
import { Image, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { MarkShape } from '@/brand';
import { useT } from '@/i18n';
import { c, font } from '@/theme/tokens';
import { BlueprintBackdrop } from '@/visuals/Visual';

import { useClock } from '@/teachers/clock';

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

/** The motto in two lines, for dark surfaces. */
export function Slogan({ size, center }: { size: number; center?: boolean }) {
  const { t } = useT();
  const line = { fontFamily: font.bold, fontSize: size, lineHeight: Math.round(size * 1.28), textAlign: center ? 'center' : 'left' } as const;
  return (
    <View accessible accessibilityLabel={`${t('slogan.1')} ${t('slogan.2')}`}>
      <Text style={[line, { color: c.white }]}>{t('slogan.1')}</Text>
      <Text style={[line, { color: c.goldBright }]}>{t('slogan.2')}</Text>
    </View>
  );
}

/** Navy surface. The slowly turning gears are kept for the few places that tell the Cezerî story. */
export function Blueprint({ children, style, gears }: { children?: React.ReactNode; style?: object; gears?: boolean }) {
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const time = useClock(12, !!gears);
  return (
    <View onLayout={gears ? (e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height }) : undefined} style={[{ backgroundColor: c.navy, overflow: 'hidden' }, style]}>
      {gears && box.w > 0 && (
        <Svg width={box.w} height={box.h} style={{ position: 'absolute' }} pointerEvents="none">
          <BlueprintBackdrop w={box.w} h={box.h} time={time} />
        </Svg>
      )}
      {children}
    </View>
  );
}

const TEAM = require('../../assets/classroom/team.jpg');
/** The four teachers in their classroom. With `blend` the picture melts into the dark surface above and below it. */
export function TeamPhoto({ label, blend, style }: { label: string; blend?: boolean; style?: object }) {
  const id = React.useId();
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <Photo source={TEAM} accessibilityLabel={label} contentFit="cover" contentPosition="bottom" transition={250} style={fill} />
      {blend && (
        <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1 1" style={fill} pointerEvents="none">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={c.deep} stopOpacity={1} />
              <Stop offset="0.2" stopColor={c.deep} stopOpacity={0} />
              <Stop offset="0.6" stopColor={c.deep} stopOpacity={0} />
              <Stop offset="1" stopColor={c.deep} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="1" height="1" fill={`url(#${id})`} />
        </Svg>
      )}
    </View>
  );
}
const fill = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, width: '100%', height: '100%' } as const;
