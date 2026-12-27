import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInUp, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { APP } from '@/brand';
import { useT } from '@/i18n';
import { c, font } from '@/theme/tokens';
import { Blueprint, Slogan } from '@/ui/brand';
import { firstPage } from '@/ui/shell';
import { ElephantClock } from '@/visuals/Machines';

/** The opening never keeps anyone waiting longer than three seconds. */
const SHOWN_MS = 2800;

/** Mobile opening: the elephant clock comes alive once while the name appears. Tap to skip. Browsers have index.web.tsx. */
export default function Splash() {
  const { t } = useT();
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const show = useSharedValue(still ? 1 : 0);
  const left = useRef(false);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    router.replace(firstPage() as never);
  }, []);

  useEffect(() => {
    if (!still) show.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.back(1.3)) });
    const h = setTimeout(leave, still ? 2000 : SHOWN_MS);
    return () => clearTimeout(h);
  }, [still, show, leave]);

  const rise = useAnimatedStyle(() => ({ opacity: Math.min(1, show.value * 1.4), transform: [{ translateY: (1 - show.value) * 30 }, { scale: 0.86 + show.value * 0.14 }] }));

  return (
    <Pressable accessibilityLabel={`Cezeri AI. ${t('skip')}`} onPress={leave} style={{ flex: 1 }}>
      <Blueprint gears style={{ flex: 1, backgroundColor: c.deep, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={rise}><ElephantClock size={Math.min(width * 0.82, height * 0.42, 400)} label={t('machine.elephant')} /></Animated.View>
        <Animated.View entering={FadeInUp.delay(350).duration(400)} style={{ alignItems: 'center', marginTop: 14, paddingHorizontal: 30 }}>
          <Text accessibilityRole="header" style={{ fontFamily: font.heavy, fontSize: 46, letterSpacing: -1, color: c.white }}>Cezeri AI</Text>
          <View style={{ marginTop: 12 }}><Slogan size={19} center /></View>
        </Animated.View>
        <Animated.View entering={FadeIn.delay(600)} style={{ position: 'absolute', bottom: 40 }}>
          <Text style={{ fontFamily: font.semi, fontSize: 14, color: c.gold }}>{APP.display}</Text>
        </Animated.View>
      </Blueprint>
    </Pressable>
  );
}
