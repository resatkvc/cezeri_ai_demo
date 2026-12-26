import type { L, Question, SubjectId } from '@/content/types';

export type Role = 'student' | 'teacher' | 'parent' | 'admin';

export type User = {
  id: string;
  role: Role;
  name: string;
  email: string;
  password: string;
  number?: string;
  phone?: string;
  classId?: string;
  childId?: string;
  subjectId?: SubjectId;
  active: boolean;
};

export type SchoolClass = { id: string; name: string; grade: 5 | 6 | 7 };

export type Attempt = {
  id: string;
  studentId: string;
  subjectId: SubjectId;
  topicId: string;
  kind: 'quiz' | 'homework' | 'exam';
  title: L;
  correct: number;
  total: number;
  score: number;
  at: number;
  assignmentId?: string;
  /** Per-question outcome, only for attempts made in the app. */
  answers?: { topicId: string; ok: boolean }[];
};

export type Assignment = {
  id: string;
  kind: 'homework' | 'exam';
  title: L;
  note?: L;
  subjectId: SubjectId;
  topicId: string;
  classId: string;
  questions: Question[];
  minutes?: number;
  createdAt: number;
  dueAt: number;
  teacherId: string;
};

export type Message = { id: string; from: string; to: string; text: L; at: number; read: boolean };
export type Notice = { id: string; userId: string; icon: string; title: L; body: L; at: number; read: boolean; href?: string };
export type PlanId = 'monthly' | 'yearly';
export type Purchase = { id: string; packageId: string; plan: PlanId; price: number; at: number; buyerId: string; studentId: string };
export type LessonPlan = { id: string; title: L; topicId: string; minutes: number; at: number; sections: { title: L; minutes?: number; items: L[] }[] };
export type AiFeature = 'tutor' | 'parent' | 'questions' | 'plan' | 'message';
