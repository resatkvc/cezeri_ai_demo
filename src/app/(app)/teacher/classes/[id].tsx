import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { ResultRows, Score, SubjectCard, SubjectDot, TopicMastery, TrendCard, WeakList } from '@/features/insight/parts';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Avatar, Btn, Card, Cols, Empty, Page, Row, Tag, Txt } from '@/ui/kit';

export default function StudentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, l, date } = useT();
  const x = useLearner(id);
  const parent = useStore((s) => s.users.find((u) => u.childId === id));
  if (!x.user) return <Page narrow><Empty icon="account-off-outline" title={t('stu.gone')} text={t('quiz.goneText')} action={t('nav.classes')} onAction={() => router.replace('/teacher/classes')} /></Page>;
  const tasks = [...x.todo, ...x.finished];
  return (
    <Page>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <Avatar name={x.user.name} size={64} />
        <View style={{ flexGrow: 1, gap: 3 }}>
          <Txt v="h1">{x.user.name}</Txt>
          <Txt>{`${x.cls?.name ?? ''}, ${t('cls.no', { n: x.user.number ?? '' })}, ${t('prog.overall')}: ${x.overall === null ? t('noData') : t('pct', { n: x.overall })}`}</Txt>
        </View>
        {parent && <Btn icon="email-edit-outline" title={t('stu.msg')} onPress={() => router.push(`/messages?to=${parent.id}`)} />}
      </View>
      <Cols ratio={[1.35, 1]}>
        <>
          <TrendCard x={x} />
          <TopicMastery x={x} />
        </>
        <>
          <WeakList x={x} title={t('prog.missing')} onOpen={(k) => router.push(`/lesson/${k}`)} />
          <SubjectCard x={x} />
          <Card style={{ gap: 4 }}>
            <Txt v="h2">{t('stu.tasks')}</Txt>
            {tasks.length === 0 && <Txt>{t('stu.noTasks')}</Txt>}
            {tasks.map((k, i) => <Row key={k.a.id} last={i === tasks.length - 1} left={<SubjectDot id={k.a.subjectId} />} title={l(k.a.title)} sub={t('tasks.due', { d: date(k.a.dueAt) })} right={k.attempt ? <Score value={k.attempt.score} /> : <Tag text={t(k.state === 'late' ? 'stu.late' : 'stu.wait')} tone={k.state === 'late' ? 'bad' : 'navy'} />} onPress={() => router.push(`/teacher/tasks/${k.a.id}`)} />)}
          </Card>
          <Card style={{ gap: 4 }}>
            <Txt v="h2" color={c.deep}>{t('prog.results')}</Txt>
            <ResultRows list={x.mine.slice(0, 4)} />
          </Card>
        </>
      </Cols>
    </Page>
  );
}
