import { useMemo } from 'react';

import type { SubjectId } from '@/content';
import { PASS, assignmentState, groupSuccess, subjectSuccess, topicMastery, weakTopics, weeklyTrend } from '@/domain/analytics';
import { useNow } from '@/features/insight/useLearner';
import { classes, useAttempts, useStore, visibleTopics } from '@/store';

/** One class seen through one subject. */
export function useClass(classId: string, subjectId: SubjectId) {
  const opened = useNow();
  const attempts = useAttempts();
  const { users, assignments, hiddenTopics } = useStore();
  return useMemo(() => {
    const now = attempts.reduce((m, a) => Math.max(m, a.at), opened);
    const cls = classes.find((k) => k.id === classId)!;
    const topics = visibleTopics(hiddenTopics).filter((t) => t.subjectId === subjectId && t.grade === cls.grade);
    const kids = users
      .filter((u) => u.role === 'student' && u.classId === classId)
      .map((u) => ({ u, value: subjectSuccess(attempts, u.id, subjectId), weak: weakTopics(attempts, u.id, topics, 1)[0]?.topic, cells: topics.map((t) => topicMastery(attempts, u.id, t.id)) }));
    const ids = kids.map((k) => k.u.id);
    const mapped = topics.map((t, i) => {
      const v = kids.map((k) => k.cells[i]).filter((x): x is number => x !== null);
      return { t, i, avg: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null };
    });
    const tasks = assignments
      .filter((a) => a.classId === classId)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((a) => {
        const st = kids.map((k) => ({ u: k.u, ...assignmentState(a, attempts, k.u.id, now) }));
        const done = st.filter((x) => x.state === 'done');
        return { a, done: done.sort((x, y) => y.attempt!.score - x.attempt!.score), waiting: st.filter((x) => x.state !== 'done'), avg: done.length ? Math.round(done.reduce((n, x) => n + x.attempt!.score, 0) / done.length) : null, late: a.dueAt < now };
      });
    return {
      cls, kids, topics, now, tasks,
      map: mapped.filter((m) => m.avg !== null),
      success: groupSuccess(attempts, ids, subjectId),
      trend: weeklyTrend(attempts, ids, now, 8, subjectId),
      support: kids.filter((k) => k.value !== null && k.value < PASS).sort((a, b) => a.value! - b.value!),
    };
  }, [attempts, users, assignments, hiddenTopics, classId, subjectId, opened]);
}
export type ClassView = ReturnType<typeof useClass>;
