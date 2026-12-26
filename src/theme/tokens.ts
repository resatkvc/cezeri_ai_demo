import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/** Colours measured on the school's public site: navy #0f2e4a, deep #06213b, gold #d1a14a / #e8b240, cream #f7f5ed. */
export const c = {
  navy: '#0F2E4A',
  deep: '#06213B',
  ink: '#091329',
  body: '#334451',
  muted: '#5F7280',
  gold: '#D1A14A',
  goldBright: '#E8B240',
  goldInk: '#7E5A12',
  goldWash: '#FBF1DA',
  cream: '#F7F5ED',
  white: '#FFFFFF',
  line: '#E3E1D6',
  mist: '#E9EFF3',
  burgundy: '#6E1F35',
  good: '#1B7F5C',
  goodWash: '#E2F3EB',
  warn: '#A8650B',
  warnWash: '#FCEFD9',
  bad: '#B3362B',
  badWash: '#FBE6E3',
  onNavy: '#FFFFFF',
  onNavySoft: '#B9CBD9',
  navyLine: '#24486A',
} as const;

export const font = {
  regular: 'Barlow_500Medium',
  semi: 'Barlow_600SemiBold',
  bold: 'Barlow_700Bold',
  heavy: 'Barlow_800ExtraBold',
} as const;

export const type = {
  display: { fontFamily: font.heavy, fontSize: 34, lineHeight: 38, letterSpacing: -0.5 },
  h1: { fontFamily: font.heavy, fontSize: 26, lineHeight: 31, letterSpacing: -0.3 },
  h2: { fontFamily: font.bold, fontSize: 20, lineHeight: 25 },
  h3: { fontFamily: font.bold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: font.regular, fontSize: 14, lineHeight: 19 },
  label: { fontFamily: font.semi, fontSize: 14, lineHeight: 18 },
} satisfies Record<string, TextStyle>;

export const radius = { s: 10, m: 13, l: 20, pill: 999 } as const;

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  web: { boxShadow: '0 10px 28px rgba(6,33,59,0.08)' } as ViewStyle,
  android: { elevation: 2 },
  default: { shadowColor: c.deep, shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
})!;

export const WIDE = 960;
