import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { teachers } from '@/content';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, radius } from '@/theme/tokens';
import { Blueprint, Logo } from '@/ui/brand';
import { Btn, Icon, Txt, useWide } from '@/ui/kit';
import { ROLE_COLOR, ROLE_ICON } from '@/ui/RoleSwitcher';
import { LangSwitch } from '@/ui/shell';
import { WaterClock } from '@/ui/WaterClock';

export default function Onboarding() {
  const { t } = useT();
  const wide = useWide();
  const inset = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const finish = () => {
    useStore.getState().set({ onboarded: true });
    router.replace('/login');
  };
  const art = [
    <View key="a" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: wide ? 620 : 330 }}>
      {teachers.map((p) => <TeacherLive key={p.id} id={p.id} size={150} mood="happy" fps={10} bust />)}
    </View>,
    <WaterClock key="b" value={0.68} label={t('pct', { n: 68 })} size={wide ? 270 : 230} />,
    <View key="c" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'center', width: 300 }}>
      {(['student', 'teacher', 'parent', 'admin'] as const).map((r) => (
        <View key={r} style={{ width: 138, height: 128, borderRadius: radius.l, backgroundColor: ROLE_COLOR[r], borderWidth: 1, borderColor: c.gold, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon name={ROLE_ICON[r]} size={42} color={c.white} />
          <Txt v="label" color={c.white} center>{t(`role.${r}`)}</Txt>
        </View>
      ))}
    </View>,
  ];
  const text = [['on.1.t', 'on.1.d'], ['on.2.t', 'on.2.d'], ['on.3.t', 'on.3.d']] as const;
  return (
    <Blueprint style={{ flex: 1 }}>
      <View style={{ paddingTop: inset.top + 14, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Logo size={36} />
        <LangSwitch dark />
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Animated.View key={i} entering={FadeInRight.duration(380)} style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: wide ? 70 : 28 }}>
          {art[i]}
          <View style={{ maxWidth: 420, gap: 12 }}>
            <Txt v="display" color={c.white} heading center={!wide}>{t(text[i][0])}</Txt>
            <Txt color={c.onNavySoft} center={!wide}>{t(text[i][1])}</Txt>
          </View>
        </Animated.View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: inset.bottom + 22, flexDirection: 'row', alignItems: 'center', gap: 14, alignSelf: 'center', width: '100%', maxWidth: 720 }}>
        <View style={{ flexDirection: 'row', gap: 8, flex: 1 }} accessibilityLabel={`${i + 1} / 3`}>
          {art.map((_, k) => <View key={k} style={{ width: k === i ? 28 : 9, height: 9, borderRadius: 5, backgroundColor: k === i ? c.goldBright : c.navyLine }} />)}
        </View>
        {i < 2 && <Btn kind="onNavy" title={t('skip')} onPress={finish} />}
        <Btn title={i < 2 ? t('next') : t('start')} icon={i < 2 ? undefined : 'rocket-launch-outline'} onPress={() => (i < 2 ? setI(i + 1) : finish())} />
      </View>
    </Blueprint>
  );
}
