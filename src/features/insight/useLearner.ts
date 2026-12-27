import { useMemo, useState } from 'react';

import { subjects } from '@/content';
import { assignmentState, badges, dailyPlan, dayKey, levelOf, overallSuccess, streak, subjectSuccess, weakTopics, weeklyTrend, xpOf } from '@/domain/analytics';
import { hasAccess } from '@/domain/packages';
import { classes, subjectIds, useAttempts, useStore, visibleTopics } from '@/store';

/** The time a screen was opened. Rendering stays pure while the numbers stay current. */
export const useNow = () => useState(() => Date.now())[0];

/** Everything the product knows about one student, computed from shared data. Used by student, parent and teacher screens. */
export function useLearner(studentId: string) {
  const opened = useNow();
  const attempts = useAttempts();
  const { users, assignments, purchases, hiddenTopics, watched, carded, recent, planDone, activeDays, chats } = useStore();
  return useMemo(() => {
    const user = users.find((u) => u.id === studentId);
    const cls = classes.find((k) => k.id === user?.classId);
    // Results that arrive while the screen is open belong to "now" as well.
    const now = attempts.reduce((m, a) => Math.max(m, a.at), opened);
    const mine = attempts.filter((a) => a.studentId === studentId).sort((a, b) => b.at - a.at);
    const topics = visibleTopics(hiddenTopics).filter((t) => t.grade === (cls?.grade ?? 6));
    const open = topics.filter((t) => hasAccess(t, purchases, studentId));
    const tasks = assignments.filter((a) => a.classId === cls?.id).map((a) => ({ a, ...assignmentState(a, attempts, studentId, now) }));
    const date = dayKey(now);
    const plan = dailyPlan({ attempts, assignments, studentId, classId: cls?.id ?? '', topics: open, watched: watched[studentId] ?? [], now, date });
    const done = plan.filter((p) => planDone[date]?.includes(p.id)).length;
    const days = streak(activeDays, now);
    const asked = Object.values(chats).reduce((n, c) => n + (c?.messages.filter((m) => m.from === 'me').length ?? 0), 0);
    const trend = weeklyTrend(attempts, [studentId], now);
    return {
      user, cls, now, date, mine, topics, open, plan, done, planDone: planDone[date] ?? [], trend,
      gain: trend.length > 1 ? trend[trend.length - 1].value - trend[0].value : 0,
      todo: tasks.filter((x) => x.state !== 'done').sort((x, y) => x.a.dueAt - y.a.dueAt),
      finished: tasks.filter((x) => x.state === 'done').sort((x, y) => y.attempt!.at - x.attempt!.at),
      overall: overallSuccess(attempts, studentId, subjectIds),
      bySubject: subjects.map((s) => ({ subject: s, value: subjectSuccess(attempts, studentId, s.id) })),
      weak: weakTopics(attempts, studentId, topics, 4),
      streak: days,
      level: levelOf(xpOf(attempts, studentId)),
      badges: badges({ attempts, studentId, tutorQuestions: asked, streakDays: days, openAssignments: tasks.filter((x) => x.state !== 'done').length }),
      watched: watched[studentId] ?? [],
      carded: carded[studentId] ?? [],
      recent: open.some((k) => k.id === recent[studentId]?.topicId) ? recent[studentId] : null,
      attempts,
    };
  }, [attempts, users, assignments, purchases, hiddenTopics, watched, carded, recent, planDone, activeDays, chats, studentId, opened]);
}
export type Learner = ReturnType<typeof useLearner>;
