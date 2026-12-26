import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { Score, SubjectDot } from '@/features/insight/parts';
import { useClass, type ClassView } from '@/features/teacher/useClass';
import { useT } from '@/i18n';
import { useMe, useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Bars } from '@/ui/charts';
import { Avatar, Btn, Card, Cols, Empty, MathText, Notice, Page, Row, Tag, Txt } from '@/ui/kit';

export default function TaskDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
  const a = useStore((s) => s.assignments.find((x) => x.id === id));
  const x = useClass(a?.classId ?? '6a', a?.subjectId ?? 'math');
  const k = x.tasks.find((z) => z.a.id === id);
  if (!k) return <Page narrow><Empty icon="clipboard-remove-outline" title={t('tt.gone')} text={t('quiz.goneText')} action={t('nav.assignments')} onAction={() => router.replace('/teacher/tasks')} /></Page>;
  return <Detail x={x} k={k} />;
}

function Detail({ x, k }: { x: ClassView; k: ClassView['tasks'][number] }) {
  const { t, l, date, ago } = useT();
  const me = useMe()!;
  const users = useStore((s) => s.users);
  const [reminded, setReminded] = useState(false);
  const { a } = k;
  const detailed = k.done.filter((d) => d.attempt!.answers?.length === a.questions.length);
  const remind = () => {
    for (const w of k.waiting) {
      const parent = users.find((u) => u.childId === w.u.id);
      if (parent) useStore.getState().sendMessage(me.id, parent.id, { tr: `Merhaba, ${w.u.name.split(' ')[0]} için “${a.title.tr}” çalışması bekliyor. Son gün ${new Date(a.dueAt).toLocaleDateString('tr-TR')}.`, en: `Hello, “${a.title.en}” is still open for ${w.u.name.split(' ')[0]}. It is due on ${new Date(a.dueAt).toLocaleDateString('en-GB')}.` });
    }
    setReminded(true);
  };
  return (
    <Page>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
        <SubjectDot id={a.subjectId} size={56} />
        <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 220, gap: 4 }}>
          <Txt v="h1">{l(a.title)}</Txt>
          <Txt>{[x.cls.name, t(`kind.${a.kind}`), t('tasks.n', { n: a.questions.length }), t(k.late ? 'tasks.late' : 'tasks.due', { d: date(a.dueAt) })].join(', ')}</Txt>
        </View>
        <Btn small kind="outline" icon="eye-outline" title={t('studio.preview')} onPress={() => router.push(`/quiz/${a.topicId}?task=${a.id}`)} />
      </View>
      <Cols ratio={[1.15, 1]}>
        <>
          {k.done.length ? (
            <Card style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <Txt v="h2">{t('tt.results')}</Txt>
                <Tag text={`${t('tt.handed', { a: k.done.length, b: x.kids.length })}, ${t('tt.avg')} ${t('pct', { n: k.avg! })}`} />
              </View>
              {k.done.map((d, i) => <Row key={d.u.id} last={i === k.done.length - 1} left={<Avatar name={d.u.name} />} title={d.u.name} sub={`${t('prog.score', { c: d.attempt!.correct, n: d.attempt!.total })}, ${ago(d.attempt!.at)}`} right={<Score value={d.attempt!.score} />} onPress={() => router.push(`/teacher/classes/${d.u.id}`)} />)}
            </Card>
          ) : <Empty icon="tray" title={t('tt.nobody')} text={t('tt.nobodyText')} />}
          <Card style={{ gap: 12 }}>
            <Txt v="h2">{t('tt.waiting')}</Txt>
            {k.waiting.length ? (
              <>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{k.waiting.map((w) => <Tag key={w.u.id} text={w.u.name} />)}</View>
                {reminded ? <Notice tone="good" title={t('tt.reminded')} /> : <Btn small kind="navy" icon="bell-ring-outline" title={t('tt.remind')} onPress={remind} style={{ alignSelf: 'flex-start' }} />}
              </>
            ) : <Txt>{t('tt.everyone')}</Txt>}
          </Card>
        </>
        <Card style={{ gap: 16 }}>
          <Txt v="h2">{t('tt.questions')}</Txt>
          {a.questions.map((q, i) => {
            const right = detailed.filter((d) => d.attempt!.answers![i].ok).length;
            return (
              <View key={q.id} style={{ gap: 7, borderTopWidth: i ? 1 : 0, borderColor: c.line, paddingTop: i ? 14 : 0 }}>
                <MathText bold color={c.deep}>{`${i + 1}. ${l(q.text)}`}</MathText>
                <MathText v="small" color={c.good}>{t('quiz.correct') + l(q.options[q.answer])}</MathText>
                {detailed.length > 0 && <Bars rows={[{ id: q.id, label: t('tt.perQ', { a: right, b: detailed.length }), value: Math.round((right / detailed.length) * 100), color: '#1F6FB2' }]} />}
              </View>
            );
          })}
        </Card>
      </Cols>
    </Page>
  );
}
