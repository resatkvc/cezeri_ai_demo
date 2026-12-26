import type { L } from '@/content';
import type { VisualSpec } from '@/visuals/types';

import type { GenQuestion } from './generator';

export type Block =
  | { t: 'text'; v: L }
  | { t: 'steps'; title?: L; items: L[] }
  | { t: 'points'; items: L[] }
  | { t: 'visual'; spec: VisualSpec }
  | { t: 'quiz'; q: GenQuestion };

export type Reply = {
  intent: string;
  topicId?: string;
  blocks: Block[];
  /** What the teacher says aloud. */
  say: L;
  suggestions: L[];
};

/** Everything a real model would also need; a remote implementation can replace the mock behind this shape. */
export type TutorContext = { teacherId: string; topicId?: string; lastQuestion?: GenQuestion; simplerCount: number; seed: number };
