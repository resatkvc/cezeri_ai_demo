import { Redirect, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { getSubject, getTeacher, subjects, units, type SubjectId } from '@/content';
import { TopicRow } from '@/features/learn/TopicRow';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { useMe, useStore, visibleTopics } from '@/store';
import { Portrait } from '@/teachers/Portrait';
import { c, radius } from '@/theme/tokens';
import { Card, Choice, Page, Txt } from '@/ui/kit';

export default function SubjectPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!subjects.some((s) => s.id === id)) return <Redirect href="/student/courses" />;
  return <SubjectView key={id} id={id as SubjectId} />;
}

function SubjectView({ id }: { id: SubjectId }) {
  const { t, l } = useT();
  const x = useLearner(useMe()!.id);
  const hidden = useStore((s) => s.hiddenTopics);
  const sub = getSubject(id);
  const teacher = getTeacher(sub.teacherId);
  const all = visibleTopics(hidden).filter((k) => k.subjectId === id);
  const grades = ([5, 6, 7] as const).filter((g) => all.some((k) => k.grade === g));
  const [grade, setGrade] = useState<string>(String(x.cls?.grade ?? 6));
  const list = all.filter((k) => String(k.grade) === grade);
  /** The topic the student was working on, or the first one that is not locked. */
  const start = list.find((k) => k.id === x.recent?.topicId)?.id ?? list.find((k) => x.open.some((o) => o.id === k.id))?.id;
  return (
    <Page>
      <View style={{ backgroundColor: sub.wash, borderRadius: radius.l, flexDirection: 'row', alignItems: 'flex-end', overflow: 'hidden' }}>
        <View style={{ flex: 1, padding: 20, gap: 5, alignSelf: 'center' }}>
          <Txt v="display" color={c.deep} heading>{l(sub.title)}</Txt>
          <Txt color={c.body}>{`${teacher.name}: ${l(teacher.bio)}`}</Txt>
        </View>
        <Portrait id={teacher.id} size={132} />
      </View>
      {grades.length > 1 && <Choice value={grade} onChange={setGrade} options={grades.map((g) => ({ id: String(g), label: t('courses.grade', { n: g }) }))} />}
      {units.filter((u) => list.some((k) => k.unitId === u.id)).map((u) => {
        const own = list.filter((k) => k.unitId === u.id);
        return (
          <View key={u.id} style={{ gap: 10 }}>
            <Txt v="h2">{l(u.title)}</Txt>
            <Card pad={4} style={{ paddingHorizontal: 18 }}>{own.map((k, i) => <TopicRow key={k.id} topic={k} x={x} last={i === own.length - 1} first={k.id === start} />)}</Card>
          </View>
        );
      })}
    </Page>
  );
}
