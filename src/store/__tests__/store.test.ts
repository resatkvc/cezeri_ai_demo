import AsyncStorage from '@react-native-async-storage/async-storage';

import { getTopic } from '@/content';
import { assignmentState, subjectSuccess } from '@/domain/analytics';
import { hasAccess } from '@/domain/packages';
import { DEMO } from '@/domain/seed';
import { allAttempts, useStore } from '@/store';

// eslint-disable-next-line @typescript-eslint/no-require-imports
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const st = () => useStore.getState();
const flush = () => new Promise((r) => setTimeout(r, 20));
beforeEach(() => st().reset());

it('runs the whole homework loop across roles', () => {
  const topic = getTopic('m6-frac-add')!;
  const a = st().createAssignment({ kind: 'homework', title: { tr: 'Deneme', en: 'Trial' }, topicId: topic.id, classId: '6a', questions: topic.questions, dueInDays: 3, teacherId: DEMO.teacher });
  expect(st().notices.some((x) => x.userId === DEMO.student && x.body.tr.includes('Deneme'))).toBe(true);
  const before = subjectSuccess(allAttempts(st()), DEMO.student, 'math')!;
  st().submitQuiz({ studentId: DEMO.student, topicId: topic.id, questions: topic.questions, picks: topic.questions.map((q) => q.answer), assignmentId: a.id });
  const r = assignmentState(a, allAttempts(st()), DEMO.student, Date.now());
  expect(r).toMatchObject({ state: 'done', attempt: { score: 100 } });
  expect(subjectSuccess(allAttempts(st()), DEMO.student, 'math')!).toBeGreaterThan(before);
  expect(st().notices.filter((x) => [DEMO.teacher, DEMO.parent].includes(x.userId as never) && x.body.tr.includes('100'))).toHaveLength(2);
});

it('delivers a teacher message to the parent', () => {
  st().sendMessage(DEMO.teacher, DEMO.parent, { tr: 'Selam', en: 'Hi' });
  expect(st().messages.at(-1)).toMatchObject({ to: DEMO.parent, read: false });
  st().readMessages(DEMO.parent, DEMO.teacher);
  expect(st().messages.every((m) => m.to !== DEMO.parent || m.read)).toBe(true);
});

it('unlocks topics after a purchase', () => {
  const t = getTopic('s6-force')!;
  expect(hasAccess(t, st().purchases, DEMO.student)).toBe(false);
  st().buy('science', 'yearly', DEMO.parent, DEMO.student);
  expect(hasAccess(t, st().purchases, DEMO.student)).toBe(true);
});

it('persists data and keeps it when the language changes', async () => {
  st().buy('math', 'monthly', DEMO.parent, DEMO.student);
  st().setLang('en');
  await flush();
  const saved = JSON.parse((await AsyncStorage.getItem('cezeri-ai-demo'))!).state;
  expect(saved).toMatchObject({ lang: 'en' });
  expect(saved.purchases).toHaveLength(1);
  useStore.setState({ purchases: [], lang: 'tr' });
  await AsyncStorage.setItem('cezeri-ai-demo', JSON.stringify({ state: saved, version: useStore.persist.getOptions().version }));
  await useStore.persist.rehydrate();
  expect(st().purchases).toHaveLength(1);
  expect(st().lang).toBe('en');
});

it('reset restores the story but keeps the language', () => {
  st().login(DEMO.parent);
  st().setLang('en');
  st().buy('premium', 'monthly', DEMO.parent, DEMO.student);
  st().reset();
  expect(st()).toMatchObject({ lang: 'en', userId: DEMO.parent, purchases: [] });
});

it('starts the story again when older demo data is found, and keeps the settings', async () => {
  const old = { ...st(), users: [], lang: 'en', onboarded: true, userId: DEMO.student };
  await AsyncStorage.setItem('cezeri-ai-demo', JSON.stringify({ state: old, version: 1 }));
  await useStore.persist.rehydrate();
  expect(st()).toMatchObject({ lang: 'en', onboarded: true, userId: null });
  expect(st().users.length).toBeGreaterThan(20);
});
