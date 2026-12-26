import { getTopic, topics } from '@/content';
import { assignmentState, badges, dailyPlan, DAY, grade, streak, subjectSuccess, topicMastery, weakTopics, weeklyTrend } from '@/domain/analytics';
import { hasAccess, packages, yearlySaving } from '@/domain/packages';
import { DEMO, seedAssignments, seedAttempts, seedUsers } from '@/domain/seed';
import type { Attempt, Purchase } from '@/domain/types';

const now = new Date('2026-12-26T12:00:00').getTime();
const at = (score: number, days: number, topicId = 'm6-frac-add', extra: Partial<Attempt> = {}): Attempt => ({ id: `${score}-${days}-${topicId}`, studentId: 's', subjectId: 'math', topicId, kind: 'quiz', title: { tr: '', en: '' }, correct: score / 10, total: 10, score, at: now - days * DAY, ...extra });
const buy = (packageId: string, studentId = 's'): Purchase => ({ id: 'p', packageId, plan: 'monthly', price: 1, at: now, buyerId: 'x', studentId });

describe('scoring', () => {
  it('grades answers and treats blanks as wrong', () => {
    const q = getTopic('m6-frac-add')!.questions;
    const picks = q.map((x, i) => (i === 0 ? null : i === 1 ? (x.answer + 1) % 4 : x.answer));
    expect(grade(q, picks)).toMatchObject({ correct: 3, total: 5, score: 60 });
  });
  it('uses the five newest results for subject success', () => {
    expect(subjectSuccess([at(0, 30), at(80, 5), at(80, 4), at(80, 3), at(80, 2), at(100, 1)], 's', 'math')).toBe(84);
    expect(subjectSuccess([], 's', 'math')).toBeNull();
  });
});

describe('insights', () => {
  it('builds a weekly trend and carries gaps forward', () => {
    const t = weeklyTrend([at(50, 20), at(90, 1)], ['s'], now, 4);
    expect(t.map((x) => x.value)).toEqual([50, 50, 90]);
  });
  it('finds weak topics and clears them after good results', () => {
    const low = [at(40, 10, 'm6-percent')];
    expect(weakTopics(low, 's', topics)[0].topic.id).toBe('m6-percent');
    expect(topicMastery([...low, at(100, 1, 'm6-percent'), at(100, 0, 'm6-percent')], 's', 'm6-percent')).toBe(100);
  });
  it('counts streaks that end today or yesterday', () => {
    expect(streak(['2026-12-25', '2026-12-24'], now)).toBe(2);
    expect(streak(['2026-12-23'], now)).toBe(0);
  });
  it('keeps finished plan items visible for the rest of the day', () => {
    const as = seedAssignments(now);
    const input = { assignments: as, studentId: DEMO.student, classId: '6a', topics, watched: [], now, date: '2026-12-26' };
    const base = seedAttempts(seedUsers(), now);
    const before = dailyPlan({ ...input, attempts: base });
    const after = dailyPlan({ ...input, attempts: [...base, at(100, 0, 'm6-percent', { studentId: DEMO.student, assignmentId: 'as-1' })] });
    expect(before[0].assignmentId).toBe('as-1');
    expect(after.map((x) => x.id)).toEqual(before.map((x) => x.id));
  });
  it('awards badges only for work done in the app', () => {
    expect(badges({ attempts: [at(100, 1)], studentId: 's', tutorQuestions: 0, streakDays: 0, openAssignments: 0 }).perfect).toBe(false);
    expect(badges({ attempts: [at(100, 1, 'm6-frac-add', { answers: [] })], studentId: 's', tutorQuestions: 5, streakDays: 5, openAssignments: 0 })).toMatchObject({ perfect: true, curious: true, streak: true });
  });
});

describe('assignments', () => {
  it('moves from open to late to done', () => {
    const [a] = seedAssignments(now);
    expect(assignmentState(a, [], 's', now).state).toBe('open');
    expect(assignmentState(a, [], 's', now + 9 * DAY).state).toBe('late');
    expect(assignmentState(a, [at(80, 0, a.topicId, { assignmentId: a.id })], 's', now).state).toBe('done');
  });
});

describe('packages', () => {
  const locked = getTopic('s6-force')!;
  it('opens only the purchased subject, for the right student', () => {
    expect(hasAccess(locked, [], 's')).toBe(false);
    expect(hasAccess(locked, [buy('math')], 's')).toBe(false);
    expect(hasAccess(locked, [buy('science')], 's')).toBe(true);
    expect(hasAccess(locked, [buy('science')], 'other')).toBe(false);
    expect(hasAccess(getTopic('s6-eclipse')!, [], 's')).toBe(true);
  });
  it('premium opens every topic', () => {
    expect(topics.every((t) => hasAccess(t, [buy('premium')], 's'))).toBe(true);
  });
  it('every package unlocks something and yearly is cheaper', () => {
    for (const p of packages) {
      expect(topics.some((t) => !t.free && p.subjects.includes(t.subjectId))).toBe(true);
      expect(yearlySaving(p)).toBeGreaterThan(0);
    }
  });
});

describe('seed', () => {
  it('is deterministic and shows percentages as the weak spot', () => {
    const a = seedAttempts(seedUsers(), now);
    expect(a).toEqual(seedAttempts(seedUsers(), now));
    expect(a.every((x) => x.at <= now && x.score >= 0 && x.score <= 100)).toBe(true);
    expect(weakTopics(a, DEMO.student, topics)[0].topic.id).toBe('m6-percent');
  });
});
