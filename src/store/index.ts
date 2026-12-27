import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getSubject, getTopic, subjects, topics, type L, type Lang, type Question, type SubjectId, type TeacherId } from '@/content';
import { s } from '@/content/build';
import { dayKey, grade } from '@/domain/analytics';
import { packages, priceOf } from '@/domain/packages';
import { DEMO, classes, seedAssignments, seedAttempts, seedMessages, seedNotices, seedSubmissions, seedUsers } from '@/domain/seed';
import type { AiFeature, Assignment, Attempt, LessonPlan, Message, Notice, PlanId, Purchase, User } from '@/domain/types';
import type { Block } from '@/services/ai/types';
import type { GenQuestion } from '@/services/ai/generator';

export type ChatMessage = { id: string; from: 'me' | 'teacher'; text?: string; blocks?: Block[]; say?: L; suggestions?: L[]; at: number; topicId?: string; pick?: number };
export type Chat = { messages: ChatMessage[]; topicId?: string; simplerCount: number; lastQuestion?: GenQuestion };

export type Recent = { topicId: string; kind: 'video' | 'tutor' | 'cards' | 'quiz' };

type Data = {
  seededAt: number;
  users: User[];
  /** Results created in the app plus classmates' submissions. History is rebuilt from `seededAt`. */
  attempts: Attempt[];
  assignments: Assignment[];
  messages: Message[];
  notices: Notice[];
  purchases: Purchase[];
  plans: LessonPlan[];
  chats: Partial<Record<TeacherId, Chat>>;
  /** Where a student stopped in a lesson: "student:topic" to beat. */
  lessons: Record<string, number>;
  watched: Record<string, string[]>;
  /** Topics whose flash cards a student has finished. */
  carded: Record<string, string[]>;
  /** The last activity of every student, for "continue where you stopped". */
  recent: Record<string, Recent>;
  planDone: Record<string, string[]>;
  activeDays: string[];
  hiddenTopics: string[];
  aiUsage: Record<string, Partial<Record<AiFeature, number>>>;
};

type Settings = { lang: Lang; onboarded: boolean; autoSpeak: boolean; rate: number; userId: string | null; hydrated: boolean };

type Actions = {
  setLang: (l: Lang) => void;
  set: (p: Partial<Pick<Settings, 'onboarded' | 'autoSpeak' | 'rate' | 'hydrated'>>) => void;
  login: (userId: string) => void;
  logout: () => void;
  submitQuiz: (p: { studentId: string; topicId: string; questions: Question[]; picks: (number | null)[]; assignmentId?: string; title?: L }) => Attempt;
  createAssignment: (p: { kind: Assignment['kind']; title: L; note?: L; topicId: string; classId: string; questions: Question[]; dueInDays: number; minutes?: number; teacherId: string }) => Assignment;
  sendMessage: (from: string, to: string, text: L) => void;
  readMessages: (me: string, other: string) => void;
  readNotices: (userId: string, id?: string) => void;
  buy: (packageId: string, plan: PlanId, buyerId: string, studentId: string) => Purchase;
  savePlan: (p: LessonPlan) => void;
  deletePlan: (id: string) => void;
  patchChat: (t: TeacherId, fn: (c: Chat) => Chat) => void;
  clearChat: (t: TeacherId) => void;
  saveLesson: (key: string, beat: number | null) => void;
  markWatched: (studentId: string, topicId: string) => void;
  finishCards: (studentId: string, topicId: string) => void;
  visit: (studentId: string, topicId: string, kind: Recent['kind']) => void;
  togglePlan: (day: string, id: string, on?: boolean) => void;
  toggleUser: (id: string) => void;
  addUser: (p: Pick<User, 'name' | 'role' | 'email' | 'classId' | 'subjectId'>) => User;
  toggleTopic: (id: string) => void;
  countAi: (f: AiFeature) => void;
  reset: () => void;
};

export type State = Data & Settings & Actions;

let n = 0;
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(n++).toString(36)}`;

export function freshData(now = Date.now()): Data {
  const users = seedUsers();
  const assignments = seedAssignments(now);
  const day = 86_400_000;
  return {
    seededAt: now, users, assignments,
    attempts: seedSubmissions(users, assignments, now),
    messages: seedMessages(now), notices: seedNotices(now), purchases: [], plans: [], chats: {}, lessons: {},
    watched: { [DEMO.student]: ['m6-frac-basic'] }, carded: {}, recent: { [DEMO.student]: { topicId: 'm6-frac-add', kind: 'tutor' } }, planDone: {},
    activeDays: [1, 2, 3, 4].map((d) => dayKey(now - d * day)),
    hiddenTopics: [],
    aiUsage: Object.fromEntries([41, 58, 63, 52, 77, 34, 0].map((v, i) => [dayKey(now - (6 - i) * day), { tutor: v, parent: Math.round(v * 0.18), questions: Math.round(v * 0.22), plan: Math.round(v * 0.1), message: Math.round(v * 0.08) }])),
  };
}

const notice = (userId: string, icon: string, title: L, body: L, href?: string): Notice => ({ id: uid('no'), userId, icon, title, body, at: Date.now(), read: false, href });

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...freshData(),
      lang: 'tr', onboarded: false, autoSpeak: true, rate: 1, userId: null, hydrated: false,

      setLang: (lang) => set({ lang }),
      set: (p) => set(p),
      login: (userId) => set((st) => {
        const today = dayKey(Date.now());
        const student = st.users.find((u) => u.id === userId)?.role === 'student';
        return { userId, onboarded: true, activeDays: student && !st.activeDays.includes(today) ? [...st.activeDays, today] : st.activeDays };
      }),
      logout: () => set({ userId: null }),

      submitQuiz: ({ studentId, topicId, questions, picks, assignmentId, title }) => {
        const st = get();
        const topic = getTopic(topicId)!;
        const as = st.assignments.find((a) => a.id === assignmentId);
        const r = grade(questions, picks);
        const attempt: Attempt = { id: uid('at'), studentId, topicId, subjectId: topic.subjectId, kind: as?.kind ?? 'quiz', title: as?.title ?? title ?? topic.title, ...r, at: Date.now(), assignmentId };
        const student = st.users.find((u) => u.id === studentId);
        const parent = st.users.find((u) => u.childId === studentId);
        const first = student?.name.split(' ')[0] ?? '';
        const news: Notice[] = [];
        if (as) news.push(notice(as.teacherId, 'account-check-outline', s('Yeni teslim | New submission'), s(`${student?.name}, “${as.title.tr}” çalışmasını %${r.score} ile tamamladı. | ${student?.name} completed “${as.title.en}” with ${r.score}%.`), `/teacher/tasks/${as.id}`));
        if (parent) news.push(notice(parent.id, 'chart-line', s('Yeni sonuç | New result'), s(`${first}, “${attempt.title.tr}” çalışmasında %${r.score} aldı. | ${first} scored ${r.score}% in “${attempt.title.en}”.`), '/parent/results'));
        set({ attempts: [...st.attempts, attempt], notices: [...news, ...st.notices] });
        return attempt;
      },

      createAssignment: ({ dueInDays, ...p }) => {
        const st = get();
        const now = Date.now();
        const a: Assignment = { ...p, id: uid('as'), subjectId: getTopic(p.topicId)!.subjectId, createdAt: now, dueAt: now + dueInDays * 86_400_000 };
        const cls = classes.find((k) => k.id === p.classId)!;
        const kids = st.users.filter((u) => u.role === 'student' && u.classId === p.classId);
        const exam = p.kind === 'exam';
        const news = kids.flatMap((k) => {
          const parent = st.users.find((u) => u.childId === k.id);
          return [
            notice(k.id, exam ? 'timer-outline' : 'clipboard-text-outline', exam ? s('Yeni sınav | New exam') : s('Yeni ödev | New homework'), s(`“${a.title.tr}” sana atandı. | “${a.title.en}” was assigned to you.`), '/student/tasks'),
            ...(parent ? [notice(parent.id, 'clipboard-text-outline', s('Yeni çalışma atandı | New task assigned'), s(`${cls.name} sınıfına “${a.title.tr}” verildi. | “${a.title.en}” was assigned to ${cls.name}.`), '/parent/results')] : []),
          ];
        });
        set({ assignments: [a, ...st.assignments], notices: [...news, ...st.notices] });
        return a;
      },

      sendMessage: (from, to, text) => {
        const st = get();
        const sender = st.users.find((u) => u.id === from);
        set({ messages: [...st.messages, { id: uid('ms'), from, to, text, at: Date.now(), read: false }], notices: [notice(to, 'message-text-outline', s('Yeni mesaj | New message'), s(`${sender?.name} size yazdı. | ${sender?.name} sent you a message.`), '/messages'), ...st.notices] });
      },
      readMessages: (me, other) => {
        if (get().messages.some((m) => m.to === me && m.from === other && !m.read)) set((st) => ({ messages: st.messages.map((m) => (m.to === me && m.from === other ? { ...m, read: true } : m)) }));
      },
      readNotices: (userId, id) => set((st) => ({ notices: st.notices.map((x) => (x.userId === userId && (!id || x.id === id) ? { ...x, read: true } : x)) })),

      buy: (packageId, plan, buyerId, studentId) => {
        const p = packages.find((k) => k.id === packageId)!;
        const purchase: Purchase = { id: uid('pu'), packageId, plan, price: priceOf(p, plan), at: Date.now(), buyerId, studentId };
        const to = [...new Set([buyerId, studentId])].map((u) => notice(u, 'lock-open-variant-outline', s('Paket açıldı | Package unlocked'), s(`${p.title.tr} artık aktif. Kilitli konular açıldı. | ${p.title.en} is now active. Locked topics are open.`), '/market'));
        set((st) => ({ purchases: [...st.purchases, purchase], notices: [...to, ...st.notices] }));
        return purchase;
      },

      savePlan: (p) => set((st) => ({ plans: [p, ...st.plans.filter((x) => x.id !== p.id)] })),
      deletePlan: (id) => set((st) => ({ plans: st.plans.filter((x) => x.id !== id) })),
      patchChat: (t, fn) => set((st) => ({ chats: { ...st.chats, [t]: fn(st.chats[t] ?? { messages: [], simplerCount: 0 }) } })),
      clearChat: (t) => set((st) => ({ chats: { ...st.chats, [t]: undefined } })),
      saveLesson: (key, beat) => set((st) => {
        const { [key]: _old, ...rest } = st.lessons;
        return { lessons: beat === null ? rest : { ...rest, [key]: beat } };
      }),
      markWatched: (studentId, topicId) => set((st) => (st.watched[studentId]?.includes(topicId) ? {} : { watched: { ...st.watched, [studentId]: [...(st.watched[studentId] ?? []), topicId] } })),
      finishCards: (studentId, topicId) => set((st) => (st.carded[studentId]?.includes(topicId) ? {} : { carded: { ...st.carded, [studentId]: [...(st.carded[studentId] ?? []), topicId] } })),
      visit: (studentId, topicId, kind) => set((st) => (st.recent[studentId]?.topicId === topicId && st.recent[studentId].kind === kind ? {} : { recent: { ...st.recent, [studentId]: { topicId, kind } } })),
      togglePlan: (day, id, on) => set((st) => {
        const cur = st.planDone[day] ?? [];
        const want = on ?? !cur.includes(id);
        return want === cur.includes(id) ? {} : { planDone: { ...st.planDone, [day]: want ? [...cur, id] : cur.filter((x) => x !== id) } };
      }),
      toggleUser: (id) => set((st) => ({ users: st.users.map((u) => (u.id === id ? { ...u, active: !u.active } : u)) })),
      addUser: (p) => {
        const st = get();
        const cls = classes.find((k) => k.id === p.classId);
        const count = st.users.filter((u) => u.classId === p.classId).length;
        const u: User = { ...p, id: uid('us'), password: '1234', active: true, number: p.role === 'student' && cls ? `${cls.grade}${cls.id.endsWith('a') ? 1 : 2}${String(count + 1).padStart(2, '0')}` : undefined };
        set({ users: [...st.users, u] });
        return u;
      },
      toggleTopic: (id) => set((st) => ({ hiddenTopics: st.hiddenTopics.includes(id) ? st.hiddenTopics.filter((x) => x !== id) : [...st.hiddenTopics, id] })),
      countAi: (f) => set((st) => {
        const d = dayKey(Date.now());
        const cur = st.aiUsage[d] ?? {};
        return { aiUsage: { ...st.aiUsage, [d]: { ...cur, [f]: (cur[f] ?? 0) + 1 } } };
      }),
      /** Restores the demo story; language, voice settings and the signed-in role stay. */
      reset: () => set((st) => {
        const d = freshData();
        return { ...d, userId: st.userId && d.users.some((u) => u.id === st.userId) ? st.userId : null };
      }),
    }),
    {
      name: 'cezeri-ai-demo',
      version: 3,
      // Older demo data had other people, passwords and prices; the story starts again and the settings stay.
      migrate: (old) => ({ ...(old as State), ...freshData(), userId: null }),
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated: _h, ...st }) => Object.fromEntries(Object.entries(st).filter(([, v]) => typeof v !== 'function')) as unknown as State,
      onRehydrateStorage: () => () => useStore.setState({ hydrated: true }),
    },
  ),
);

let history: { at: number; list: Attempt[] } | null = null;
let merged: { live: Attempt[]; at: number; all: Attempt[] } | null = null;
/** Seeded history plus everything that happened in the demo. Memoised by reference. */
export function allAttempts(st: Pick<Data, 'seededAt' | 'attempts'>): Attempt[] {
  if (history?.at !== st.seededAt) history = { at: st.seededAt, list: seedAttempts(seedUsers(), st.seededAt) };
  if (!merged || merged.live !== st.attempts || merged.at !== st.seededAt) merged = { live: st.attempts, at: st.seededAt, all: [...history.list, ...st.attempts] };
  return merged.all;
}

export const useAttempts = () => useStore(allAttempts);
export const useMe = () => useStore((st) => st.users.find((u) => u.id === st.userId) ?? null);
export const subjectIds: SubjectId[] = subjects.map((x) => x.id);
export const visibleTopics = (hidden: string[]) => topics.filter((t) => !hidden.includes(t.id));
export { classes, getSubject };
