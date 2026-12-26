import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInUp, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { APP, MarkShape } from '@/brand';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { c, font } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { homeOf } from '@/ui/shell';

const S = 172;

/** The gear winds up, one drop falls from the tank and the name appears. Tap to skip. */
export default function Splash() {
  const { t } = useT();
  const still = useReducedMotion();
  const spin = useSharedValue(still ? 0 : -200);
  const size = useSharedValue(still ? 1 : 0.5);
  const fall = useSharedValue(still ? 0 : -330);
  const ring = useSharedValue(0);
  const left = useRef(false);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    const s = useStore.getState();
    const me = s.users.find((u) => u.id === s.userId);
    router.replace((me ? homeOf(me.role) : s.onboarded ? '/login' : '/onboarding') as never);
  }, []);

  useEffect(() => {
    if (!still) {
      spin.value = withTiming(0, { duration: 1150, easing: Easing.out(Easing.cubic) });
      size.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.back(1.4)) });
      fall.value = withDelay(650, withSequence(withTiming(10, { duration: 420, easing: Easing.in(Easing.quad) }), withTiming(0, { duration: 180 })));
      ring.value = withDelay(1060, withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }));
    }
    const h = setTimeout(leave, still ? 1200 : 2900);
    return () => clearTimeout(h);
  }, [still, spin, size, fall, ring, leave]);

  const gear = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }, { scale: size.value }] }));
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: fall.value }] }));
  const ripple = useAnimatedStyle(() => ({ opacity: ring.value === 0 ? 0 : 0.7 * (1 - ring.value), transform: [{ scale: 0.7 + ring.value * 1.5 }] }));

  return (
    <Pressable accessibilityLabel={`Cezeri AI. ${t('skip')}`} onPress={leave} style={{ flex: 1 }}>
      <Blueprint gears style={{ flex: 1, backgroundColor: c.deep, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: S, height: S }}>
          <Animated.View style={[StyleSheet.absoluteFill, ripple]}>
            <Svg width={S} height={S} viewBox="0 0 100 100">
              <Circle cx={50} cy={50} r={47} fill="none" stroke={c.goldBright} strokeWidth={2} />
            </Svg>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, gear]}>
            <Svg width={S} height={S} viewBox="0 0 100 100">
              <MarkShape fill={0} />
            </Svg>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, drop]}>
            <Svg width={S} height={S} viewBox="0 0 100 100">
              <Path d="M 54 24 C 62 38 71 46 71 57 A 17 17 0 0 1 37 57 C 37 46 46 38 54 24 Z" fill={c.goldBright} />
              <Circle cx={48} cy={59} r={4} fill="#FFFFFF" opacity={0.75} />
            </Svg>
          </Animated.View>
        </View>
        <Animated.View entering={FadeInUp.delay(1150).duration(450)} style={{ alignItems: 'center', marginTop: 26, paddingHorizontal: 30 }}>
          <Text accessibilityRole="header" style={{ fontFamily: font.heavy, fontSize: 46, letterSpacing: -1, color: c.white }}>Cezeri AI</Text>
          <Text style={{ fontFamily: font.semi, fontSize: 17, color: c.onNavySoft, marginTop: 6, textAlign: 'center' }}>{t('splash.tag')}</Text>
        </Animated.View>
        <Animated.View entering={FadeIn.delay(1500)} style={{ position: 'absolute', bottom: 40 }}>
          <Text style={{ fontFamily: font.semi, fontSize: 14, color: c.gold }}>{APP.display}</Text>
        </Animated.View>
      </Blueprint>
    </Pressable>
  );
}
