import type { VisualSpec } from '@/visuals/types';

export type Lang = 'tr' | 'en';
/** Text that exists in both product languages. */
export type L = { tr: string; en: string };

export type SubjectId = 'math' | 'turkish' | 'science' | 'english' | 'social' | 'ict';
export type TeacherId = 'mizan' | 'damla' | 'divit' | 'echo';

export type Question = {
  id: string;
  topicId: string;
  text: L;
  options: L[];
  answer: number;
  explain: L;
};

export type Scene = { visual: VisualSpec; title: L; say: L };

export type Topic = {
  id: string;
  subjectId: SubjectId;
  grade: 5 | 6 | 7;
  unitId: string;
  title: L;
  goal: L;
  /** Included with the school licence; the rest opens with a package. */
  free: boolean;
  minutes: number;
  keywords: string[];
  summary: L;
  /** One-paragraph re-explanation with an everyday example. */
  simple: L;
  keyPoints: L[];
  example: { question: L; steps: L[]; visual?: VisualSpec };
  scenes: Scene[];
  questions: Question[];
};

export type Unit = { id: string; subjectId: SubjectId; grade: 5 | 6 | 7; title: L };

export type Subject = {
  id: SubjectId;
  title: L;
  color: string;
  wash: string;
  icon: string;
  teacherId: TeacherId;
};
