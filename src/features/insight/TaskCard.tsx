import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import type { Assignment, Attempt } from '@/domain/types';
import { useT } from '@/i18n';
import { c } from '@/theme/tokens';
import { Btn, Card, MathText, Tag, Txt } from '@/ui/kit';

import { Score, SubjectDot } from './parts';

export function TaskCard({ a, state, attempt, action = true }: { a: Assignment; state: 'done' | 'late' | 'open'; attempt?: Attempt; action?: boolean }) {
  const { t, l, date } = useT();
  return (
    <Card style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <SubjectDot id={a.subjectId} size={48} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt v="h3" color={c.deep}>{l(a.title)}</Txt>
          <Txt v="small" color={state === 'late' ? c.bad : c.muted}>{[t(`kind.${a.kind}`), t('tasks.n', { n: a.questions.length }), a.minutes ? t('minutes', { n: a.minutes }) : '', state === 'done' ? date(attempt!.at) : t(state === 'late' ? 'tasks.late' : 'tasks.due', { d: date(a.dueAt) })].filter(Boolean).join(', ')}</Txt>
        </View>
        {attempt ? <Score value={attempt.score} /> : a.kind === 'exam' && <Tag text={t('kind.exam')} icon="timer-outline" tone="gold" />}
      </View>
      {a.note && !!l(a.note) && <MathText v="small" color={c.body}>{t('tasks.note') + l(a.note)}</MathText>}
      {action && state !== 'done' && <Btn small title={t('tasks.go')} icon="arrow-right" onPress={() => router.push(`/quiz/${a.topicId}?task=${a.id}`)} style={{ alignSelf: 'flex-start' }} />}
    </Card>
  );
}
