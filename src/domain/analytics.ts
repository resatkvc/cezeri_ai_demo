import type { SubjectId, Topic } from '@/content/types';

import type { Assignment, Attempt } from './types';

export const DAY = 86_400_000;
export const WEEK = 7 * DAY;
export const PASS = 70;

const mean = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

export const scoreOf = (correct: number, total: number) => (total > 0 ? Math.round((correct / total) * 100) : 0);

export function grade(questions: { answer: number; topicId: string }[], picks: (number | null)[]) {
  const answers = questions.map((q, i) => ({ topicId: q.topicId, ok: picks[i] === q.answer }));
  const correct = answers.filter((a) => a.ok).length;
  return { correct, total: questions.length, score: scoreOf(correct, questions.length), answers };
}

const newest = (xs: Attempt[]) => [...xs].sort((a, b) => b.at - a.at);

/** Current success in a subject: the mean of the five most recent results. */
export function subjectSuccess(attempts: Attempt[], studentId: string, subjectId: SubjectId): number | null {
  return mean(newest(attempts.filter((a) => a.studentId === studentId && a.subjectId === subjectId)).slice(0, 5).map((a) => a.score));
}

export function overallSuccess(attempts: Attempt[], studentId: string, subjectIds: SubjectId[]): number | null {
  return mean(subjectIds.map((x) => subjectSuccess(attempts, studentId, x)).filter((v): v is number => v !== null));
}

export function groupSuccess(attempts: Attempt[], studentIds: string[], subjectId: SubjectId): number | null {
  return mean(studentIds.map((x) => subjectSuccess(attempts, x, subjectId)).filter((v): v is number => v !== null));
}

/** Weekly averages, oldest first. A week without results repeats the previous value. */
export function weeklyTrend(attempts: Attempt[], studentIds: string[], now: number, weeks = 8, subjectId?: SubjectId): { at: number; value: number }[] {
  const ids = new Set(studentIds);
  const mine = attempts.filter((a) => ids.has(a.studentId) && (!subjectId || a.subjectId === subjectId));
  const out: { at: number; value: number }[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const end = now - i * WEEK;
    const v = mean(mine.filter((a) => a.at > end - WEEK && a.at <= end).map((a) => a.score));
    const prev = out[out.length - 1]?.value;
    if (v !== null || prev !== undefined) out.push({ at: end, value: v ?? prev! });
  }
  return out;
}

/** Mastery of one topic: the mean of its two latest results, or null when never tried. */
export function topicMastery(attempts: Attempt[], studentId: string, topicId: string): number | null {
  return mean(
    newest(attempts.filter((a) => a.studentId === studentId && (a.topicId === topicId || a.answers?.some((x) => x.topicId === topicId))))
      .slice(0, 2)
      .map((a) => {
        const own = a.answers?.filter((x) => x.topicId === topicId);
        return own?.length ? scoreOf(own.filter((x) => x.ok).length, own.length) : a.score;
      }),
  );
}

export function weakTopics(attempts: Attempt[], studentId: string, topics: Topic[], limit = 3): { topic: Topic; mastery: number }[] {
  return topics
    .map((topic) => ({ topic, mastery: topicMastery(attempts, studentId, topic.id) }))
    .filter((x): x is { topic: Topic; mastery: number } => x.mastery !== null && x.mastery < PASS)
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, limit);
}

export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const today = () => dayKey(Date.now());

/** Consecutive active days ending today or yesterday. */
export function streak(days: string[], now: number): number {
  const set = new Set(days);
  let t = set.has(dayKey(now)) ? now : now - DAY;
  let n = 0;
  while (set.has(dayKey(t))) {
    n++;
    t -= DAY;
  }
  return n;
}

export type AssignmentState = 'done' | 'late' | 'open';
export function assignmentState(a: Assignment, attempts: Attempt[], studentId: string, now: number): { state: AssignmentState; attempt?: Attempt } {
  const attempt = attempts.find((x) => x.assignmentId === a.id && x.studentId === studentId);
  return { state: attempt ? 'done' : a.dueAt < now ? 'late' : 'open', attempt };
}

export type PlanItem = { id: string; kind: 'assignment' | 'review' | 'video' | 'quiz' | 'tutor'; topicId: string; minutes: number; assignmentId?: string };

/** Today's plan: what is due first, then the weakest topic, then something new. */
export function dailyPlan(input: { attempts: Attempt[]; assignments: Assignment[]; studentId: string; classId: string; topics: Topic[]; watched: string[]; now: number; date: string }): PlanItem[] {
  const { attempts, assignments, studentId, classId, topics, watched, now, date } = input;
  const dayStart = new Date(`${date}T00:00:00`).getTime();
  // Judge against the state at the start of the day so finished items stay visible.
  const before = attempts.filter((a) => a.at < dayStart);
  const items: PlanItem[] = [];
  const due = assignments
    .filter((a) => a.classId === classId && a.createdAt < now && a.dueAt >= dayStart && !before.some((x) => x.assignmentId === a.id && x.studentId === studentId))
    .sort((a, b) => a.dueAt - b.dueAt)[0];
  if (due) items.push({ id: `a-${due.id}`, kind: 'assignment', topicId: due.topicId, minutes: due.minutes ?? 15, assignmentId: due.id });
  // Homework already covers its own topic, so the review picks another weak one when it can.
  const weakest = weakTopics(before, studentId, topics, 2).map((w) => w.topic);
  const weak = weakest.find((w) => w.id !== due?.topicId) ?? weakest[0];
  if (weak) {
    items.push({ id: `r-${weak.id}`, kind: 'tutor', topicId: weak.id, minutes: 10 });
    items.push({ id: `q-${weak.id}`, kind: 'quiz', topicId: weak.id, minutes: 8 });
  }
  const seen = new Set(before.filter((a) => a.studentId === studentId).map((a) => a.topicId));
  const next = topics.find((t) => t.id !== weak?.id && !seen.has(t.id)) ?? topics.find((t) => t.id !== weak?.id && !watched.includes(t.id)) ?? topics[0];
  if (next) items.push({ id: `v-${next.id}`, kind: 'video', topicId: next.id, minutes: 5 });
  return items;
}

export type BadgeId = 'first' | 'perfect' | 'five' | 'streak' | 'curious' | 'homework' | 'explorer' | 'climber';
export function badges(input: { attempts: Attempt[]; studentId: string; tutorQuestions: number; streakDays: number; openAssignments: number }): Record<BadgeId, boolean> {
  const mine = input.attempts.filter((a) => a.studentId === input.studentId);
  const own = mine.filter((a) => a.answers);
  return {
    first: own.length > 0,
    perfect: own.some((a) => a.score === 100),
    five: own.length >= 5,
    streak: input.streakDays >= 5,
    curious: input.tutorQuestions >= 5,
    homework: mine.some((a) => a.assignmentId) && input.openAssignments === 0,
    explorer: new Set(mine.map((a) => a.subjectId)).size >= 5,
    climber: mine.some((a, i) => mine.some((b, j) => i !== j && a.topicId === b.topicId && a.at < b.at && b.score - a.score >= 20)),
  };
}

export const xpOf = (attempts: Attempt[], studentId: string) => attempts.filter((a) => a.studentId === studentId).reduce((sum, a) => sum + a.correct * 10, 0);
export const levelOf = (xp: number) => ({ level: Math.floor(xp / 500) + 1, into: xp % 500, need: 500 });
