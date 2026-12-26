import type { VisualSpec } from '@/visuals/types';

import type { L, Question, Scene, SubjectId, Topic } from './types';

/** "Türkçe | English" -> L. Without a bar the text is shared and only number notation is localised. */
export function s(text: string): L {
  const i = text.indexOf(' | ');
  if (i >= 0) return { tr: text.slice(0, i).trim(), en: text.slice(i + 3).trim() };
  return { tr: text, en: text.replace(/(\d),(\d)/g, '$1.$2').replace(/%(\d+(?:\.\d+)?)/g, '$1%') };
}

const hash = (str: string) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** Raw question: the correct option is written first; positions are shuffled deterministically. */
export type RawQ = [text: string, options: string[], explain: string];

export function question(topicId: string, ix: number, [text, options, explain]: RawQ): Question {
  const id = `${topicId}-q${ix + 1}`;
  const order = options.map((_, i) => i).sort((a, b) => hash(`${id}:${a}`) - hash(`${id}:${b}`));
  return { id, topicId, text: s(text), options: order.map((i) => s(options[i])), answer: order.indexOf(0), explain: s(explain) };
}

type RawTopic = {
  id: string;
  unit: string;
  grade?: 5 | 6 | 7;
  free?: boolean;
  minutes?: number;
  title: string;
  goal: string;
  keywords: string;
  summary: string;
  simple: string;
  points: string[];
  example: { q: string; steps: string[]; visual?: VisualSpec };
  scenes: [title: string, visual: VisualSpec, say: string][];
  questions: RawQ[];
};

export function topic(subjectId: SubjectId, r: RawTopic): Topic {
  return {
    id: r.id,
    subjectId,
    grade: r.grade ?? 6,
    unitId: r.unit,
    title: s(r.title),
    goal: s(r.goal),
    free: r.free ?? false,
    minutes: r.minutes ?? 12,
    keywords: r.keywords.split(',').map((k) => k.trim()),
    summary: s(r.summary),
    simple: s(r.simple),
    keyPoints: r.points.map(s),
    example: { question: s(r.example.q), steps: r.example.steps.map(s), visual: r.example.visual },
    scenes: r.scenes.map(([t, visual, say]): Scene => ({ title: s(t), visual, say: s(say) })),
    questions: r.questions.map((q, i) => question(r.id, i, q)),
  };
}
