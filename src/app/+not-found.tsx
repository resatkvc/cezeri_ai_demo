import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { useT } from '@/i18n';
import { useMe } from '@/store';
import { c } from '@/theme/tokens';
import { Empty } from '@/ui/kit';
import { homeOf } from '@/ui/shell';

export default function NotFound() {
  const { t } = useT();
  const me = useMe();
  return (
    <View style={{ flex: 1, backgroundColor: c.cream, justifyContent: 'center', padding: 24 }}>
      <Empty icon="map-marker-question-outline" title={t('404.t')} text={t('404.d')} action={t('404.do')} onAction={() => router.replace((me ? homeOf(me.role) : '/login') as never)} />
    </View>
  );
}
