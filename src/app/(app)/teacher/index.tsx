import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { getSubject } from '@/content';
import { Score } from '@/features/insight/parts';
import { ClassPicker, TopicMap } from '@/features/teacher/parts';
import { useClass } from '@/features/teacher/useClass';
import { useT } from '@/i18n';
import { useMe } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Trend } from '@/ui/charts';
import { Avatar, Card, Cols, Empty, Grid, Icon, Page, Row, Tap, Txt, useWide } from '@/ui/kit';

export default function TeacherHome() {
  const { t, l } = useT();
  const wide = useWide();
  const me = useMe()!;
  const sub = me.subjectId ?? 'math';
  const [cid, setCid] = useState('6a');
  const x = useClass(cid, sub);
  const last = x.tasks[0];
  const facts: [string, string, string][] = [
    ['gauge', t('te.class'), x.success === null ? t('noData') : t('pct', { n: x.success })],
    ['clipboard-check-outline', t('te.handed'), last ? t('te.of', { a: last.done.length, b: x.kids.length }) : '–'],
    ['hand-heart-outline', t('te.support'), `${x.support.length} ${t('te.students')}`],
  ];
  const hero = (
    <Blueprint style={{ paddingHorizontal: wide ? 32 : 18, paddingVertical: wide ? 32 : 22 }}>
      <View style={{ width: '100%', maxWidth: 1116, alignSelf: 'center', gap: 18 }}>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 14, justifyContent: 'space-between', alignItems: wide ? 'flex-end' : 'stretch' }}>
          <View style={{ gap: 5, flexShrink: 1 }}>
            <Txt v="display" color={c.white} heading>{t('te.hello', { name: me.name.split(' ')[0] })}</Txt>
            <Txt color={c.onNavySoft}>{t('te.lead', { cls: x.cls.name, sub: l(getSubject(sub).title) })}</Txt>
          </View>
          <ClassPicker dark value={cid} onChange={setCid} />
        </View>
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: c.navyLine, paddingTop: 16, gap: wide ? 40 : 14 }}>
          {facts.map(([icon, k, v]) => (
            <View key={k} style={{ flex: 1, gap: 3 }}>
              <Icon name={icon} color={c.goldBright} />
              <Txt v={wide ? 'h1' : 'h2'} color={c.white} heading={false}>{v}</Txt>
              <Txt v="small" color={c.onNavySoft}>{k}</Txt>
            </View>
          ))}
        </View>
      </View>
    </Blueprint>
  );
  return (
    <Page hero={hero}>
      <View style={{ gap: 12 }}>
        <Txt v="h2">{t('te.quick')}</Txt>
        <Grid min={wide ? 260 : 300} gap={12}>
          {([['quiz', 'te.q.quiz', 'head-question-outline'], ['plan', 'te.q.plan', 'notebook-edit-outline'], ['msg', 'te.q.msg', 'email-edit-outline']] as const).map(([tab, key, icon]) => (
            <Tap key={tab} onPress={() => router.push(`/teacher/studio?tab=${tab}`)} label={t(key)} style={{ flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.goldWash, borderRadius: radius.l, padding: 16, minHeight: 64 }}>
              <Icon name={icon} size={28} color={c.goldInk} />
              <Txt v="h3" color={c.deep} style={{ flex: 1 }}>{t(key)}</Txt>
              <Icon name="arrow-right" color={c.goldInk} />
            </Tap>
          ))}
        </Grid>
      </View>
      <TopicMap x={x} />
      <Cols ratio={[1.2, 1]}>
        <Card style={{ gap: 12 }}>
          <Txt v="h2">{t('te.trend')}</Txt>
          <Trend data={x.trend} color={getSubject(sub).color} height={210} />
        </Card>
        {x.support.length ? (
          <Card style={{ gap: 4 }}>
            <Txt v="h2">{t('te.needs')}</Txt>
            {x.support.slice(0, 4).map((k, i, all) => <Row key={k.u.id} last={i === all.length - 1} left={<Avatar name={k.u.name} />} title={k.u.name} sub={k.weak ? t('te.weakIn', { x: l(k.weak.title) }) : undefined} right={<Score value={k.value!} />} onPress={() => router.push(`/teacher/classes/${k.u.id}`)} />)}
          </Card>
        ) : (
          <Empty icon="check-decagram-outline" title={t('te.needsNone')} text={t('te.needsNoneText')} />
        )}
      </Cols>
    </Page>
  );
}
