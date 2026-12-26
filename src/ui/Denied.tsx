import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import type { Role } from '@/domain/types';
import { useT } from '@/i18n';
import { c } from '@/theme/tokens';

import { signOut } from './AccountMenu';
import { Btn, Icon, Txt } from './kit';
import { homeOf } from './shell';

/** Covers a page that belongs to another role. */
export function Denied({ role }: { role: Role }) {
  const { t } = useT();
  return (
    <View accessibilityLiveRegion="polite" style={[StyleSheet.absoluteFill, { backgroundColor: c.cream, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }]}>
      <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: c.goldWash, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="shield-lock-outline" size={42} color={c.goldInk} />
      </View>
      <Txt v="h1" center>{t('denied.t')}</Txt>
      <Txt center style={{ maxWidth: 420 }}>{t('denied.d', { x: t(`role.${role}`) })}</Txt>
      <Btn icon="home-variant-outline" title={t('denied.home')} onPress={() => router.replace(homeOf(role) as never)} style={{ marginTop: 8 }} />
      <Btn kind="ghost" title={t('denied.other')} onPress={signOut} />
    </View>
  );
}
