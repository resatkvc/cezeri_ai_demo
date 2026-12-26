import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useT } from '@/i18n';
import { useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Btn, Empty } from '@/ui/kit';

void SplashScreen.preventAutoHideAsync();

/** Shown by Expo Router when a screen throws. */
export function ErrorBoundary({ retry }: { error: Error; retry: () => Promise<void> }) {
  const { t } = useT();
  return (
    <View style={{ flex: 1, backgroundColor: c.cream, justifyContent: 'center', padding: 24, gap: 16 }}>
      <Empty icon="cog-refresh-outline" title={t('crash.t')} text={t('crash.d')} />
      <Btn title={t('retry')} icon="refresh" onPress={() => void retry()} />
    </View>
  );
}

export default function Root() {
  const [fonts, fontError] = useFonts({
    Barlow_500Medium: require('@expo-google-fonts/barlow/500Medium/Barlow_500Medium.ttf'),
    Barlow_600SemiBold: require('@expo-google-fonts/barlow/600SemiBold/Barlow_600SemiBold.ttf'),
    Barlow_700Bold: require('@expo-google-fonts/barlow/700Bold/Barlow_700Bold.ttf'),
    Barlow_800ExtraBold: require('@expo-google-fonts/barlow/800ExtraBold/Barlow_800ExtraBold.ttf'),
  });
  const hydrated = useStore((s) => s.hydrated);
  const lang = useStore((s) => s.lang);
  const ready = (fonts || !!fontError) && hydrated;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  useEffect(() => {
    if (Platform.OS === 'web') document.documentElement.lang = lang;
  }, [lang]);
  if (!ready) return <View style={{ flex: 1, backgroundColor: c.deep }} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: c.deep } }} />
    </SafeAreaProvider>
  );
}
