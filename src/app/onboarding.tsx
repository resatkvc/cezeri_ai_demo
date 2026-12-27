import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/i18n';
import { useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Blueprint, Logo } from '@/ui/brand';
import { Btn, Icon, Txt, useWide } from '@/ui/kit';
import { ROLE_COLOR, ROLE_ICON } from '@/ui/roles';
import { LangSwitch } from '@/ui/shell';
import { CastleClock, MusicBoat, WaterWorks, WHEELS } from '@/visuals/Machines';

export default function Onboarding() {
  const { t } = useT();
  const wide = useWide();
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const finish = () => {
    useStore.getState().set({ onboarded: true });
    router.replace('/login');
  };
  const size = wide ? 460 : Math.min(width - 48, 380, height * 0.42);
  const machines = [
    { key: 'machine.boat', art: <MusicBoat size={size} label={t('machine.boat')} /> },
    { key: 'machine.castle', art: <CastleClock size={size * 0.94} label={t('machine.castle')} /> },
    { key: 'machine.water', art: <Wheels size={size * 0.94} label={t('machine.water')} /> },
  ] as const;
  const text = [['on.1.t', 'on.1.d'], ['on.2.t', 'on.2.d'], ['on.3.t', 'on.3.d']] as const;
  return (
    <Blueprint style={{ flex: 1 }}>
      <View style={{ paddingTop: inset.top + 14, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Logo size={36} />
        <LangSwitch dark />
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Animated.View key={i} entering={FadeInRight.duration(380)} style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: wide ? 70 : 28 }}>
          <View style={{ alignItems: 'center', gap: 10 }}>
            {machines[i].art}
            <Txt v="small" color={c.gold} center>{t(machines[i].key)}</Txt>
          </View>
          <View style={{ maxWidth: 420, gap: 12 }}>
            <Txt v="display" color={c.white} heading center={!wide}>{t(text[i][0])}</Txt>
            <Txt color={c.onNavySoft} center={!wide}>{t(text[i][1])}</Txt>
          </View>
        </Animated.View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: inset.bottom + 22, flexDirection: 'row', alignItems: 'center', gap: 14, alignSelf: 'center', width: '100%', maxWidth: 720 }}>
        <View style={{ flexDirection: 'row', gap: 8, flex: 1 }} accessibilityLabel={`${i + 1} / 3`}>
          {machines.map((_, k) => <View key={k} style={{ width: k === i ? 28 : 9, height: 9, borderRadius: 5, backgroundColor: k === i ? c.goldBright : c.navyLine }} />)}
        </View>
        {i < 2 && <Btn kind="onNavy" title={t('skip')} onPress={finish} />}
        <Btn title={i < 2 ? t('next') : t('start')} icon={i < 2 ? undefined : 'rocket-launch-outline'} onPress={() => (i < 2 ? setI(i + 1) : finish())} />
      </View>
    </Blueprint>
  );
}

const ROLES = ['student', 'teacher', 'parent', 'admin'] as const;
/** Four roles on the four wheels of one machine: when one turns, all of them do. */
function Wheels({ size, label }: { size: number; label: string }) {
  return (
    <View style={{ width: size, height: size * 0.92 }}>
      <WaterWorks size={size} label={label} faces={[ROLE_COLOR.student, ROLE_COLOR.teacher, ROLE_COLOR.parent, ROLE_COLOR.admin]} />
      {ROLES.map((r, i) => (
        <View key={r} pointerEvents="none" style={{ position: 'absolute', left: WHEELS[i].x * size - size * 0.11, top: WHEELS[i].y * size * 0.92 - size * 0.075, width: size * 0.22, height: size * 0.15, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={ROLE_ICON[r]} size={size * 0.125} color={c.white} />
        </View>
      ))}
    </View>
  );
}
