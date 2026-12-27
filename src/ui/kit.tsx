import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View, type PressableProps, type StyleProp, type TextInputInstance, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/i18n';
import { c, font, radius, shadow, type, WIDE } from '@/theme/tokens';
import { formulaTokens } from '@/visuals/Visual';

import { KeyboardRoom, dragCloses } from './keyboard';

export const useWide = () => useWindowDimensions().width >= WIDE;

type TxtProps = { v?: keyof typeof type; color?: string; center?: boolean; lines?: number; style?: StyleProp<TextStyle>; children: React.ReactNode; heading?: boolean };
export function Txt({ v = 'body', color = c.body, center, lines, style, children, heading }: TxtProps) {
  const isHead = heading ?? (v === 'display' || v === 'h1' || v === 'h2');
  return (
    <Text accessibilityRole={isHead ? 'header' : undefined} numberOfLines={lines} style={[type[v], { color: isHead && color === c.body ? c.deep : color }, center && { textAlign: 'center' }, style]}>
      {children}
    </Text>
  );
}

export const Icon = ({ name, size = 22, color = c.deep }: { name: string; size?: number; color?: string }) => <MaterialCommunityIcons name={name as never} size={size} color={color} />;

/** Text with stacked fractions: "{1/2} + {1/3}". */
export function MathText({ children, v = 'body', color = c.body, center, bold }: { children: string; v?: keyof typeof type; color?: string; center?: boolean; bold?: boolean }) {
  const base = [type[v], bold && { fontFamily: font.bold }, { color }] as StyleProp<TextStyle>;
  if (!children.includes('{')) return <Text style={[base, center && { textAlign: 'center' }]}>{children}</Text>;
  const size = type[v].fontSize;
  const label = children.replace(/[{}]/g, '');
  return (
    <View accessible accessibilityLabel={label} style={[styles.math, center && { justifyContent: 'center' }]}>
      {formulaTokens(children).flatMap((tok, i) =>
        'n' in tok
          ? [
              <View key={i} style={{ alignItems: 'center', marginHorizontal: 3 }}>
                <Text style={[base, { fontSize: size * 0.86, lineHeight: size * 1.05, fontFamily: font.bold }]}>{tok.n}</Text>
                <View style={{ height: 1.6, alignSelf: 'stretch', minWidth: size * 0.8, backgroundColor: color }} />
                <Text style={[base, { fontSize: size * 0.86, lineHeight: size * 1.05, fontFamily: font.bold }]}>{tok.d}</Text>
              </View>,
            ]
          : tok.s!.split(/\s+/).map((w, k) => (
              <Text key={`${i}-${k}`} style={base}>
                {w}
              </Text>
            )),
      )}
    </View>
  );
}

/** Focus rings are for keyboard users; a mouse click should not leave one behind. */
let keyboard = false;
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.addEventListener('keydown', () => (keyboard = true), true);
  document.addEventListener('pointerdown', () => (keyboard = false), true);
}

/** Pressable with a visible focus ring and gentle press feedback. */
export function Tap({ style, children, label, ...p }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children: React.ReactNode; label?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onFocus={() => setFocus(keyboard)}
      onBlur={() => setFocus(false)}
      {...p}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [style, hovered && !p.disabled && { opacity: 0.94 }, pressed && { opacity: 0.8, transform: [{ scale: 0.985 }] }, focus && Platform.OS === 'web' && styles.focus]}
    >
      {children}
    </Pressable>
  );
}

type BtnKind = 'gold' | 'navy' | 'outline' | 'ghost' | 'danger' | 'onNavy';
const BTN: Record<BtnKind, { bg: string; fg: string; border?: string }> = {
  gold: { bg: c.goldBright, fg: c.deep },
  navy: { bg: c.navy, fg: c.white },
  outline: { bg: c.white, fg: c.deep, border: '#C9D3DB' },
  ghost: { bg: 'transparent', fg: c.deep },
  danger: { bg: c.badWash, fg: c.bad },
  onNavy: { bg: 'rgba(255,255,255,0.1)', fg: c.white, border: 'rgba(255,255,255,0.28)' },
};
export function Btn({ title, onPress, kind = 'gold', icon, loading, disabled, small, style, full }: { title: string; onPress?: () => void; kind?: BtnKind; icon?: string; loading?: boolean; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle>; full?: boolean }) {
  const k = BTN[kind];
  const off = disabled || loading;
  return (
    <Tap onPress={onPress} disabled={off} accessibilityState={{ disabled: !!off, busy: !!loading }} label={title} style={[styles.btn, { backgroundColor: k.bg, borderColor: k.border ?? 'transparent' }, small && styles.btnSmall, full && { alignSelf: 'stretch' }, disabled && { opacity: 0.45 }, style]}>
      {loading ? <ActivityIndicator color={k.fg} /> : icon ? <Icon name={icon} size={small ? 18 : 20} color={k.fg} /> : null}
      <Text style={{ fontFamily: font.bold, fontSize: small ? 14 : 16, color: k.fg, flexShrink: 1 }}>{title}</Text>
    </Tap>
  );
}
export const IconBtn = ({ icon, label, onPress, color = c.deep, bg = 'transparent', size = 44, disabled }: { icon: string; label: string; onPress?: () => void; color?: string; bg?: string; size?: number; disabled?: boolean }) => (
  <Tap onPress={onPress} label={label} disabled={disabled} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, opacity: disabled ? 0.4 : 1 }}>
    <Icon name={icon} size={Math.round(size * 0.52)} color={color} />
  </Tap>
);

export const Card = ({ children, style, pad = 18 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; pad?: number }) => <View style={[styles.card, { padding: pad }, style]}>{children}</View>;

export const Tag = ({ text, tone = 'navy', icon }: { text: string; tone?: 'navy' | 'gold' | 'good' | 'warn' | 'bad'; icon?: string }) => {
  const [bg, fg] = { navy: [c.mist, c.navy], gold: [c.goldWash, c.goldInk], good: [c.goodWash, c.good], warn: [c.warnWash, c.warn], bad: [c.badWash, c.bad] }[tone];
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      {icon && <Icon name={icon} size={15} color={fg} />}
      <Text style={{ fontFamily: font.semi, fontSize: 13, color: fg }}>{text}</Text>
    </View>
  );
};

export const Chip = ({ text, on, onPress, icon, dark }: { text: string; on?: boolean; onPress?: () => void; icon?: string; dark?: boolean }) => (
  <Tap onPress={onPress} accessibilityState={{ selected: !!on }} label={text} style={[styles.chip, dark && { backgroundColor: 'rgba(255,255,255,0.1)', borderColor: c.navyLine }, on && { backgroundColor: dark ? c.goldBright : c.navy, borderColor: dark ? c.goldBright : c.navy }]}>
    {icon && <Icon name={icon} size={17} color={!!on !== !!dark ? c.white : c.deep} />}
    <Text style={{ fontFamily: font.semi, fontSize: 14, color: !!on !== !!dark ? c.white : c.deep, flexShrink: 1 }}>{text}</Text>
  </Tap>
);
export function Choice<T extends string>({ options, value, onChange, dark }: { options: { id: T; label: string; icon?: string }[]; value: T; onChange: (v: T) => void; dark?: boolean }) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => (
        <Chip key={o.id} text={o.label} icon={o.icon} on={o.id === value} dark={dark} onPress={() => onChange(o.id)} />
      ))}
    </View>
  );
}

export function Field({ label, error, style, ref, ...p }: TextInputProps & { label: string; error?: string; ref?: React.Ref<TextInputInstance> }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Txt v="label" color={c.deep}>
        {label}
      </Txt>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor="#76868F"
        {...p}
        onFocus={(e) => { setFocus(true); p.onFocus?.(e); }}
        onBlur={(e) => { setFocus(false); p.onBlur?.(e); }}
        style={[styles.input, p.multiline && { minHeight: 96, textAlignVertical: 'top', paddingTop: 12 }, focus && { borderColor: c.gold, borderWidth: 2, paddingHorizontal: 13 }, !!error && { borderColor: c.bad }, style]}
      />
      {error ? (
        <View accessibilityLiveRegion="polite" style={styles.row}>
          <Icon name="alert-circle-outline" size={16} color={c.bad} />
          <Txt v="small" color={c.bad} style={{ flex: 1 }}>
            {error}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

export function Avatar({ name, size = 40, color = c.navy }: { name: string; size?: number; color?: string }) {
  const p = name.split(' ');
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: font.bold, color: c.white, fontSize: size * 0.38 }}>{(p[0][0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')}</Text>
    </View>
  );
}

export function Bar({ value, color = c.gold, height = 8, track = '#E8E6DC' }: { value: number; color?: string; height?: number; track?: string }) {
  const w = useSharedValue(0);
  const still = useReducedMotion();
  useEffect(() => {
    w.value = still ? value : withTiming(value, { duration: 700 });
  }, [value, still, w]);
  const st = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(100, w.value))}%` }));
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }} style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color }, st]} />
    </View>
  );
}

export const Head = ({ title, action, onAction, sub }: { title: string; action?: string; onAction?: () => void; sub?: string }) => (
  <View style={styles.between}>
    <View style={{ flex: 1 }}>
      <Txt v="h2">{title}</Txt>
      {sub ? <Txt v="small" color={c.muted}>{sub}</Txt> : null}
    </View>
    {action && onAction ? (
      <Tap onPress={onAction} label={action} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}>
        <Text style={{ fontFamily: font.bold, fontSize: 15, color: c.goldInk }}>{action}</Text>
      </Tap>
    ) : null}
  </View>
);

/** Row used by every list in the product. */
export function Row({ left, title, sub, right, onPress, last, expanded }: { /** For rows that open in place. */ expanded?: boolean; left?: React.ReactNode; title: string; sub?: string; right?: React.ReactNode; onPress?: () => void; last?: boolean }) {
  const body = (
    <>
      {left}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontFamily: font.bold, fontSize: 16, lineHeight: 21, color: c.deep }}>{title}</Text>
        {sub ? <Txt v="small" color={c.muted}>{sub}</Txt> : null}
      </View>
      {right}
      {onPress && right === undefined ? <Icon name="chevron-right" color={c.muted} /> : null}
    </>
  );
  const st = [styles.listRow, !last && { borderBottomWidth: 1, borderBottomColor: c.line }];
  return onPress ? <Tap onPress={onPress} accessibilityState={expanded === undefined ? undefined : { expanded }} label={[title, sub].filter(Boolean).join(', ')} style={st}>{body}</Tap> : <View style={st}>{body}</View>;
}

type Ref<T extends React.ElementType> = React.RefObject<React.ComponentRef<T> | null>;
const PageScroll = React.createContext<{ scroll: Ref<typeof ScrollView>; content: Ref<typeof View> } | null>(null);
/** On a phone, new results appear further down the page; this brings them into view each time `when` gets a new value. */
export function Reveal({ when, children }: { when: string | null; children: React.ReactNode }) {
  const page = React.useContext(PageScroll);
  const wide = useWide();
  const box = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (!when || wide || !page) return;
    const later = setTimeout(() => {
      if (page.content.current) box.current?.measureLayout(page.content.current, (_x, y) => page.scroll.current?.scrollTo({ y: Math.max(0, y - 16), animated: true }));
    }, 80);
    return () => clearTimeout(later);
  }, [when, wide, page]);
  return <View ref={box} collapsable={false} style={{ gap: 14 }}>{children}</View>;
}
export function Page({ children, hero, narrow, bottom }: { children: React.ReactNode; hero?: React.ReactNode; narrow?: boolean; bottom?: React.ReactNode }) {
  const wide = useWide();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const content = useRef<React.ComponentRef<typeof View>>(null);
  const place = useMemo(() => ({ scroll, content }), []);
  return (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 36 }} keyboardShouldPersistTaps="handled" {...dragCloses}>
        <View ref={content} collapsable={false}>
          {hero}
          <PageScroll.Provider value={place}>
            <View style={{ width: '100%', maxWidth: narrow ? 760 : 1180, alignSelf: 'center', padding: wide ? 32 : 18, gap: wide ? 26 : 22 }}>{children}</View>
          </PageScroll.Provider>
        </View>
      </ScrollView>
      {bottom}
    </View>
  );
}
/** Side by side on wide screens, stacked on phones. */
export function Cols({ children, ratio }: { children: React.ReactNode[]; ratio?: number[] }) {
  const wide = useWide();
  return (
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 24 : 22, alignItems: wide ? 'flex-start' : 'stretch' }}>
      {children.filter(Boolean).map((ch, i) => (
        <View key={i} style={[{ gap: 22 }, wide && { flex: ratio?.[i] ?? 1, minWidth: 0 }]}>
          {ch}
        </View>
      ))}
    </View>
  );
}
export const Grid = ({ children, min = 240, gap = 14 }: { children: React.ReactNode; min?: number; gap?: number }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
    {React.Children.toArray(children).map((ch, i) => (
      <View key={i} style={{ flexGrow: 1, flexShrink: 1, flexBasis: min }}>
        {ch}
      </View>
    ))}
  </View>
);

export function Appear({ children, i = 0, style }: { children: React.ReactNode; i?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.duration(320).delay(Math.min(i, 8) * 45)} style={style}>
      {children}
    </Animated.View>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const wide = useWide();
  const { t } = useT();
  const inset = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={onClose}>
      <KeyboardRoom style={[styles.scrim, { justifyContent: wide ? 'center' : 'flex-end' }]}>
        <Pressable accessibilityLabel={t('close')} onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={[styles.sheet, wide ? { width: 520, borderRadius: radius.l } : { width: '100%', paddingBottom: 18 + inset.bottom }]}>
          <View style={styles.between}>
            <Txt v="h2" style={{ flex: 1 }}>{title}</Txt>
            <IconBtn icon="close" label={t('close')} onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" {...dragCloses} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 16, paddingTop: 10, paddingBottom: 6 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardRoom>
    </Modal>
  );
}

export function Notice({ tone, title, text, action, onAction }: { tone: 'good' | 'bad' | 'warn' | 'navy'; title: string; text?: string; action?: string; onAction?: () => void }) {
  const [bg, fg, icon] = { good: [c.goodWash, c.good, 'check-circle-outline'], bad: [c.badWash, c.bad, 'alert-circle-outline'], warn: [c.warnWash, c.warn, 'alert-outline'], navy: [c.mist, c.navy, 'information-outline'] }[tone];
  return (
    <View accessibilityLiveRegion="polite" style={{ backgroundColor: bg, borderRadius: radius.m, padding: 14, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <Icon name={icon} color={fg} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontFamily: font.bold, fontSize: 15, lineHeight: 21, color: fg }}>{title}</Text>
        {text ? <Txt v="small">{text}</Txt> : null}
        {action && onAction ? <Btn small kind="outline" title={action} onPress={onAction} style={{ alignSelf: 'flex-start', marginTop: 6 }} /> : null}
      </View>
    </View>
  );
}

export const Empty = ({ icon, title, text, action, onAction }: { icon: string; title: string; text: string; action?: string; onAction?: () => void }) => (
  <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 30 }}>
    <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: c.goldWash, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={28} color={c.goldInk} />
    </View>
    <Txt v="h3" color={c.deep} center>{title}</Txt>
    <Txt v="small" center style={{ maxWidth: 380 }}>{text}</Txt>
    {action && onAction ? <Btn small title={action} onPress={onAction} /> : null}
  </Card>
);

export const styles = StyleSheet.create({
  math: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 5, rowGap: 4 },
  focus: { outlineColor: c.gold, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 } as ViewStyle,
  btn: { minHeight: 50, paddingHorizontal: 22, paddingVertical: 10, borderRadius: radius.m, borderWidth: 1, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { minHeight: 44, paddingHorizontal: 16, paddingVertical: 8 },
  card: { backgroundColor: c.white, borderRadius: radius.l, borderWidth: 1, borderColor: c.line, ...shadow },
  tag: { flexDirection: 'row', gap: 5, alignItems: 'center', alignSelf: 'flex-start', borderRadius: radius.s, paddingHorizontal: 9, paddingVertical: 4 },
  chip: { minHeight: 44, flexDirection: 'row', gap: 7, alignItems: 'center', paddingHorizontal: 15, paddingVertical: 9, borderRadius: radius.pill, borderWidth: 1, borderColor: '#CDD5DB', backgroundColor: c.white },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  between: { flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'space-between' },
  input: { minHeight: 50, borderRadius: radius.m, borderWidth: 1, borderColor: '#BFCAD2', backgroundColor: c.white, paddingHorizontal: 14, fontFamily: font.regular, fontSize: 16, color: c.ink },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, minHeight: 60 },
  scrim: { flex: 1, backgroundColor: 'rgba(6,33,59,0.55)', alignItems: 'center' },
  sheet: { backgroundColor: c.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '88%' },
});
