import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { useT } from '@/i18n';
import { useMe, useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Btn, Card, Empty, Icon, Page, Row, Txt } from '@/ui/kit';

export default function Notifications() {
  const { t, l, ago } = useT();
  const me = useMe();
  const all = useStore((s) => s.notices);
  const read = useStore((s) => s.readNotices);
  if (!me) return null;
  const mine = all.filter((n) => n.userId === me.id).sort((a, b) => b.at - a.at);
  return (
    <Page narrow>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt v="h1">{t('shell.notices')}</Txt>
        {mine.some((n) => !n.read) && <Btn small kind="outline" icon="check-all" title={t('notices.readAll')} onPress={() => read(me.id)} />}
      </View>
      {mine.length === 0 ? (
        <Empty icon="bell-sleep-outline" title={t('notices.empty')} text={t('notices.emptyText')} />
      ) : (
        <Card pad={6} style={{ paddingHorizontal: 18 }}>
          {mine.map((n, i) => (
            <Row
              key={n.id}
              last={i === mine.length - 1}
              left={
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: n.read ? c.mist : c.goldWash, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={n.icon} color={n.read ? c.muted : c.goldInk} />
                </View>
              }
              title={l(n.title)}
              sub={`${l(n.body)}\n${ago(n.at)}`}
              right={n.read ? undefined : <View accessibilityLabel={t('shell.unread', { n: 1 })} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.goldBright }} />}
              onPress={() => {
                read(me.id, n.id);
                if (n.href) router.navigate(n.href as never);
              }}
            />
          ))}
        </Card>
      )}
    </Page>
  );
}
