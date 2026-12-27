import { getSubject, teachers, topics, type L, type TeacherId } from '@/content';

import { buildLesson, LESSON_SEEDS } from './lesson';
import { judge, think, welcome } from './tutor';

/** The name the recorded greetings use: the demo student. Other names are spoken by the device voice. */
export const RECORDED_NAME = 'Nesrin';

/** Questions of docs/DEMO_GUIDE.md and of the sample photos, so a presentation keeps one voice throughout. */
const ASKED: Record<TeacherId, string[]> = {
  mizan: ['3/4 + 1/6 kaç eder?', '2/3 x 3/5', '200’ün %15’i kaç?', '15% of 200', 'x + 7 = 15', '1/2 + 1/3'],
  damla: ['Yoğunluk nedir?'], divit: ['İsim nedir?'], echo: ['Simple present'],
};

/**
 * Everything a teacher says that does not depend on the student's own numbers. media-pipeline/voices.mjs records it;
 * whatever is missing here is spoken by the device.
 */
export function recordable(): { teacher: TeacherId; say: L }[] {
  const out: { teacher: TeacherId; say: L }[] = [];
  for (const t of teachers) {
    out.push({ teacher: t.id, say: welcome(t.id).say });
    for (const q of ['kimsin', 'teşekkürler', 'zzz', ...ASKED[t.id]]) out.push({ teacher: t.id, say: think(q, { teacherId: t.id, simplerCount: 0, seed: 1 }).say });
  }
  for (const topic of topics) {
    const teacher = getSubject(topic.subjectId).teacherId;
    const add = (say: L) => out.push({ teacher, say });
    const beats = buildLesson(topic, RECORDED_NAME, 1);
    beats.forEach((b) => add(b.say));
    add(welcome(teacher, topic.id).say);
    for (const q of ['neden', 'anlamadım', 'tekrar anlat', 'örnek', 'kural']) for (const simplerCount of q === 'anlamadım' ? [0, 1] : [0]) add(think(q, { teacherId: teacher, topicId: topic.id, simplerCount, seed: 1 }).say);
    add(think(topic.title.tr, { teacherId: teacher, topicId: topic.id, simplerCount: 0, seed: 1 }).say);
    // Feedback on every question a lesson can ask, right and wrong.
    const why = think('neden', { teacherId: teacher, topicId: topic.id, simplerCount: 0, seed: 1 }).blocks.flatMap((b) => (b.t === 'quiz' ? [b.q] : []));
    const asked = Array.from({ length: LESSON_SEEDS }, (_, seed) => buildLesson(topic, RECORDED_NAME, seed)).flat().flatMap((b) => (b.ask ? [b.ask] : []));
    for (const q of [...why, ...asked]) for (let pick = 0; pick < q.options.length; pick++) add(judge(q, pick).say);
  }
  return out;
}
