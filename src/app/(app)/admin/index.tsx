import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { subjects } from '@/content';
import { DAY, dayKey, groupSuccess, weeklyTrend } from '@/domain/analytics';
import { useNow } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { classes, useAttempts, useStore } from '@/store';
import { c, font } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Columns, Trend } from '@/ui/charts';
import { HeatCell } from '@/ui/Heat';
import { Card, Cols, Head, Icon, Page, Txt, useWide } from '@/ui/kit';

export default function AdminHome() {
  const { t, l, weekday } = useT();
  const wide = useWide();
  const now = useNow();
  const attempts = useAttempts();
  const { users, aiUsage } = useStore();
  const [room, setRoom] = useState(0);
  const kids = users.filter((u) => u.role === 'student' && u.active);
  const rows = classes.map((k) => {
    const ids = kids.filter((u) => u.classId === k.id).map((u) => u.id);
    return { k, ids, cells: subjects.map((s) => groupSuccess(attempts, ids, s.id)) };
  });
  const avg = (xs: (number | null)[]) => {
    const v = xs.filter((x): x is number => x !== null);
    return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
  };
  const totals = subjects.map((_, i) => avg(rows.map((r) => r.cells[i])));
  const school = avg(totals);
  const usage = Array.from({ length: 7 }, (_, i) => now - (6 - i) * DAY).map((at) => ({ id: dayKey(at), label: weekday(at), value: Object.values(aiUsage[dayKey(at)] ?? {}).reduce((a, b) => a + (b ?? 0), 0) }));
  const facts: [string, string, string][] = [
    ['school-outline', t('ad.students'), String(kids.length)],
    ['human-male-board', t('ad.teachers'), String(users.filter((u) => u.role === 'teacher' && u.active).length)],
    ['gauge', t('ad.avg'), school === null ? t('noData') : t('pct', { n: school })],
    ['robot-happy-outline', t('ad.ai'), String(usage[6].value)],
  ];
  const w = Math.max(74, Math.floor(room / subjects.length) - 4);
  const hero = (
    <Blueprint style={{ paddingHorizontal: wide ? 32 : 18, paddingVertical: wide ? 32 : 22 }}>
      <View style={{ width: '100%', maxWidth: 1116, alignSelf: 'center', gap: 18 }}>
        <View style={{ gap: 4 }}>
          <Txt v="display" color={c.white} heading>{t('ad.t')}</Txt>
          <Txt color={c.onNavySoft}>{t('ad.lead')}</Txt>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16, borderTopWidth: 1, borderColor: c.navyLine, paddingTop: 16 }}>
          {facts.map(([icon, k, v]) => (
            <View key={k} style={{ width: wide ? '25%' : '50%', gap: 2 }}>
              <Icon name={icon} color={c.goldBright} />
              <Txt v="h1" color={c.white} heading={false}>{v}</Txt>
              <Txt v="small" color={c.onNavySoft}>{k}</Txt>
            </View>
          ))}
        </View>
      </View>
    </Blueprint>
  );
  const names = [...rows.map((r) => r.k.name), t('all')];
  return (
    <Page hero={hero}>
      <Card style={{ gap: 14 }}>
        <Head title={t('ad.matrix')} sub={t('ad.matrixText')} />
        <View style={{ flexDirection: 'row' }}>
          <View style={{ width: 58, gap: 4, paddingTop: 44 }}>
            {names.map((x) => <View key={x} style={{ height: 38, justifyContent: 'center' }}><Txt v="label" color={c.deep}>{x}</Txt></View>)}
          </View>
          <ScrollView horizontal style={{ flex: 1 }} onLayout={(e) => setRoom(e.nativeEvent.layout.width)} contentContainerStyle={{ flexDirection: 'column', gap: 4, paddingBottom: 8 }}>
            <View style={{ flexDirection: 'row', gap: 4, height: 40, alignItems: 'flex-end' }}>
              {subjects.map((s) => <Text key={s.id} style={{ width: w, textAlign: 'center', fontFamily: font.semi, fontSize: 13, lineHeight: 15, color: c.body }}>{l(s.title)}</Text>)}
            </View>
            {[...rows.map((r) => r.cells), totals].map((cells, i) => (
              <View key={names[i]} accessible accessibilityLabel={`${names[i]}: ${subjects.map((s, k) => `${l(s.title)} ${cells[k] ?? t('noData')}`).join(', ')}`} style={{ flexDirection: 'row', gap: 4 }}>
                {cells.map((v, k) => <HeatCell key={subjects[k].id} value={v} width={w} strong={i === rows.length} />)}
              </View>
            ))}
          </ScrollView>
        </View>
      </Card>
      <Cols>
        <Card style={{ gap: 12 }}>
          <Txt v="h2">{t('ad.trend')}</Txt>
          <Trend data={weeklyTrend(attempts, kids.map((u) => u.id), now)} height={210} />
        </Card>
        <Card style={{ gap: 12 }}>
          <Head title={t('ad.usage')} sub={t('ad.usageText')} action={t('ad.reports')} onAction={() => router.navigate('/admin/reports')} />
          <Columns rows={usage} />
        </Card>
      </Cols>
    </Page>
  );
}
