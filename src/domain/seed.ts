import { s } from '@/content/build';
import { getTopic, subjects, topicsOf, type SubjectId } from '@/content';

import { DAY, scoreOf } from './analytics';
import type { Assignment, Attempt, Message, Notice, SchoolClass, User } from './types';

export const classes: SchoolClass[] = [
  { id: '6a', name: '6-A', grade: 6 },
  { id: '6b', name: '6-B', grade: 6 },
  { id: '7a', name: '7-A', grade: 7 },
];

/** The four demo accounts carry names chosen by the product owner; every result and all other people are made up. Sign-in details for the presentation: docs/GIRIS_BILGILERI.md */
export const DEMO = { student: 'st-nesrin', teacher: 'te-resat', parent: 'pa-halil', admin: 'ad-ersin' } as const;

const names: Record<string, string[]> = {
  '6a': ['Nesrin Kavcı', 'Kerem Kavcı', 'Zeynep Koru', 'Arda Yalın', 'Mira Tunalı', 'Ege Soylu', 'Nehir Bozkır', 'Can Erim'],
  '6b': ['Azra Çınar', 'Efe Tanrıöver', 'Duru Sayar', 'Bora Ilgaz', 'Lina Özer', 'Deniz Kutlu', 'Poyraz Uysal', 'Ada Gürsoy'],
  '7a': ['Yağız Temel', 'İpek Saran', 'Atlas Dinç', 'Derin Balkan', 'Rüzgâr Altay', 'Asya Kural', 'Toprak Esen', 'Ela Vural'],
};

export function seedUsers(): User[] {
  const st = classes.flatMap((k) =>
    names[k.id].map((name, i): User => {
      const main = k.id === '6a' && i === 0;
      return { id: main ? DEMO.student : `st-${k.id}-${i}`, role: 'student', name, number: `${k.grade}${k.id.endsWith('a') ? 1 : 2}${String(i + 1).padStart(2, '0')}`, email: main ? 'nesrin@cezeri.demo' : `${k.id}.${i + 1}@cezeri.demo`, password: main ? 'nesrin2026' : '1234', phone: main ? '5550000001' : undefined, classId: k.id, active: true };
    }),
  );
  const staff: User[] = [
    { id: DEMO.teacher, role: 'teacher', name: 'Reşat Kavcı', email: 'resat@cezeri.demo', phone: '5550000002', password: 'resat2026', subjectId: 'math', active: true },
    { id: 'te-2', role: 'teacher', name: 'Ayla Sezer', email: 'ayla@cezeri.demo', password: '1234', subjectId: 'science', active: true },
    { id: 'te-3', role: 'teacher', name: 'Onur Bilgin', email: 'onur@cezeri.demo', password: '1234', subjectId: 'turkish', active: true },
    { id: 'te-4', role: 'teacher', name: 'Sena Ulu', email: 'sena@cezeri.demo', password: '1234', subjectId: 'english', active: true },
    { id: 'te-5', role: 'teacher', name: 'Tolga Er', email: 'tolga@cezeri.demo', password: '1234', subjectId: 'social', active: true },
    { id: DEMO.parent, role: 'parent', name: 'Halil Kavcı', email: 'halil@cezeri.demo', phone: '5550000003', password: 'halil2026', childId: DEMO.student, active: true },
    { id: DEMO.admin, role: 'admin', name: 'Ersin İşçioğlu', email: 'ersin@cezeri.demo', phone: '5550000004', password: 'ersin2026', active: true },
  ];
  // every other student gets a parent so teachers can write to anyone
  const parents = st.filter((x) => x.id !== DEMO.student).map((x): User => ({ id: `pa-${x.id}`, role: 'parent', name: `${['Aylin', 'Hakan', 'Gül', 'Serkan', 'Nil', 'Barış', 'Ebru', 'Cem'][Number(x.number!.slice(-1)) % 8]} ${x.name.split(' ').pop()}`, email: `veli.${x.number}@cezeri.demo`, password: '1234', childId: x.id, active: true }));
  return [...st, ...staff, ...parents];
}

/** Small deterministic generator, so a reset always tells the same story. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MAIN: Record<SubjectId, number> = { math: 74, turkish: 88, science: 76, english: 82, social: 71, ict: 90 };
const MAIN_TOPIC: Record<string, number> = { 'm6-percent': -22, 'm6-angles': -14, 'm6-frac-basic': 12 };

/** Eight weeks of past results. Rebuilt from `now`, never persisted. */
export function seedAttempts(users: User[], now: number): Attempt[] {
  const out: Attempt[] = [];
  users
    .filter((u) => u.role === 'student' && u.classId)
    .forEach((u, si) => {
      const r = rng(1000 + si * 77);
      const ability = 58 + r() * 32;
      const g = classes.find((k) => k.id === u.classId)?.grade ?? 6;
      subjects.forEach((sub, xi) => {
        const pool = topicsOf(sub.id, 6).filter((t) => t.free);
        const own = g === 7 && sub.id === 'math' ? topicsOf('math', 7) : pool;
        const base = u.id === DEMO.student ? MAIN[sub.id] : ability + (r() - 0.5) * 22;
        const n = sub.id === 'math' ? 9 : 6;
        for (let i = 0; i < n; i++) {
          const topic = own[i % own.length];
          const p = base + (u.id === DEMO.student ? (MAIN_TOPIC[topic.id] ?? 0) : 0) + (i - n / 2) * 2.2 + (r() - 0.5) * 14;
          const correct = Math.max(2, Math.min(10, Math.round(p / 10)));
          const daysAgo = 54 - (i * 52) / (n - 1) + (xi % 3) * 0.6;
          out.push({ id: `seed-${u.id}-${sub.id}-${i}`, studentId: u.id, subjectId: sub.id, topicId: topic.id, kind: i % 4 === 3 ? 'exam' : 'quiz', title: topic.title, correct, total: 10, score: scoreOf(correct, 10), at: Math.round(now - daysAgo * DAY - r() * 3_600_000 * 5) });
        }
      });
    });
  return out;
}

export function seedAssignments(now: number): Assignment[] {
  const mk = (id: string, topicId: string, kind: Assignment['kind'], title: string, created: number, due: number, classId: string, minutes?: number): Assignment => {
    const t = getTopic(topicId)!;
    return { id, kind, title: s(title), subjectId: t.subjectId, topicId, classId, questions: t.questions, createdAt: now - created * DAY, dueAt: now + due * DAY, teacherId: DEMO.teacher, minutes };
  };
  return [
    mk('as-1', 'm6-percent', 'homework', 'Yüzdeler Alıştırması | Percentages Practice', 2, 2, '6a'),
    mk('as-2', 'm6-frac-mul', 'exam', 'Kesirler Mini Sınavı | Fractions Mini Exam', 1, 4, '6a', 10),
    mk('as-3', 'm6-ratio', 'homework', 'Oran Ödevi | Ratio Homework', 6, -1, '6b'),
  ];
}

/** Classmates' results for the seeded homework, so the teacher sees a living class. */
export function seedSubmissions(users: User[], assignments: Assignment[], now: number): Attempt[] {
  const r = rng(42);
  return assignments.flatMap((a) =>
    users
      .filter((u) => u.classId === a.classId && u.id !== DEMO.student)
      .filter(() => r() < (a.dueAt < now ? 0.9 : 0.55))
      .map((u): Attempt => {
        const total = a.questions.length;
        const correct = Math.max(1, Math.min(total, Math.round(total * (0.5 + r() * 0.55))));
        return { id: `sub-${a.id}-${u.id}`, studentId: u.id, subjectId: a.subjectId, topicId: a.topicId, kind: a.kind, title: a.title, correct, total, score: scoreOf(correct, total), at: Math.round(a.createdAt + r() * (Math.min(now, a.dueAt) - a.createdAt)), assignmentId: a.id };
      }),
  );
}

export function seedMessages(now: number): Message[] {
  return [
    { id: 'ms-1', from: DEMO.teacher, to: DEMO.parent, at: now - 3 * DAY, read: true, text: s('Merhaba Halil Bey, Nesrin bu hafta kesirlerde çok iyi ilerledi. Yüzdeler konusunda kısa bir tekrar faydalı olur. | Hello Mr Kavcı, Nesrin made very good progress with fractions this week. A short review of percentages would help.') },
    { id: 'ms-2', from: DEMO.parent, to: DEMO.teacher, at: now - 3 * DAY + 5_400_000, read: true, text: s('Teşekkür ederim hocam, akşam birlikte bakarız. | Thank you, we will look at it together this evening.') },
  ];
}

export function seedNotices(now: number): Notice[] {
  const H = 3_600_000;
  return [
    { id: 'no-1', userId: DEMO.student, icon: 'clipboard-text-outline', title: s('Yeni ödev | New homework'), body: s('Yüzdeler Alıştırması seni bekliyor. | Percentages Practice is waiting for you.'), at: now - 5 * H, read: false, href: '/student/tasks' },
    { id: 'no-2', userId: DEMO.student, icon: 'fire', title: s('Seriyi sürdür | Keep your streak'), body: s('Bugün bir test çözersen serin devam eder. | Take one quiz today to keep your streak alive.'), at: now - 9 * H, read: false, href: '/student/courses' },
    { id: 'no-3', userId: DEMO.teacher, icon: 'account-check-outline', title: s('Ödev sonuçları geliyor | Homework results are coming in'), body: s('6-A sınıfından yeni teslimler var. | There are new submissions from 6-A.'), at: now - 3 * H, read: false, href: '/teacher/tasks' },
    { id: 'no-4', userId: DEMO.parent, icon: 'chart-line', title: s('Haftalık özet hazır | Weekly summary is ready'), body: s('Nesrin’in bu haftaki gelişimini inceleyin. | See Nesrin’s progress this week.'), at: now - 7 * H, read: false, href: '/parent/progress' },
    { id: 'no-5', userId: DEMO.admin, icon: 'school-outline', title: s('Aylık rapor hazır | Monthly report is ready'), body: s('Sınıf ve ders başarı oranları güncellendi. | Class and subject success rates were updated.'), at: now - 6 * H, read: false, href: '/admin/reports' },
  ];
}
