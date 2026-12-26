import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { subjects } from '@/content';
import { TopicRow } from '@/features/learn/TopicRow';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { fold } from '@/services/ai/tutor';
import { useMe, useStore, visibleTopics } from '@/store';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, radius } from '@/theme/tokens';
import { Appear, Bar, Card, Empty, Field, Grid, Page, Tap, Txt } from '@/ui/kit';

export default function Courses() {
  const { t, l } = useT();
  const me = useMe()!;
  const x = useLearner(me.id);
  const hidden = useStore((s) => s.hiddenTopics);
  const [q, setQ] = useState('');
  const all = visibleTopics(hidden);
  const needle = fold(q.trim());
  const hits = needle.length > 1 ? all.filter((k) => fold(`${k.title.tr} ${k.title.en} ${k.keywords.join(' ')}`).includes(needle)) : [];
  return (
    <Page>
      <Txt v="h1">{t('courses.t')}</Txt>
      <Field label={t('courses.search')} placeholder={t('courses.searchHint')} value={q} onChangeText={setQ} autoCorrect={false} />
      {needle.length > 1 ? (
        hits.length ? (
          <Card pad={6} style={{ paddingHorizontal: 18 }}>{hits.map((k, i) => <TopicRow key={k.id} topic={k} x={x} last={i === hits.length - 1} />)}</Card>
        ) : (
          <Empty icon="magnify" title={t('courses.none', { q: q.trim() })} text={t('courses.noneText')} action={t('nav.tutor')} onAction={() => router.navigate('/tutor')} />
        )
      ) : (
        <Grid min={300} gap={16}>
          {subjects.map((s, i) => {
            const value = x.bySubject.find((b) => b.subject.id === s.id)?.value ?? null;
            return (
              <Appear key={s.id} i={i}>
                <Tap onPress={() => router.push(`/student/courses/${s.id}`)} label={`${l(s.title)}, ${t('courses.count', { n: all.filter((k) => k.subjectId === s.id).length })}`} style={{ borderRadius: radius.l, overflow: 'hidden', backgroundColor: s.wash, flexDirection: 'row', alignItems: 'flex-end', minHeight: 138 }}>
                  <View style={{ flex: 1, padding: 18, gap: 8, alignSelf: 'center' }}>
                    <Txt v="h1" color={c.deep}>{l(s.title)}</Txt>
                    <Txt v="label" color={c.body}>{t('courses.count', { n: all.filter((k) => k.subjectId === s.id).length })}</Txt>
                    <Bar value={value ?? 0} color={s.color} track="rgba(6,33,59,0.12)" />
                    <Txt v="small" color={c.body}>{value === null ? t('noData') : `${t('prog.bySubject')}: ${t('pct', { n: value })}`}</Txt>
                  </View>
                  <TeacherLive id={s.teacherId} size={122} bust fps={6} mood="happy" />
                </Tap>
              </Appear>
            );
          })}
        </Grid>
      )}
    </Page>
  );
}
