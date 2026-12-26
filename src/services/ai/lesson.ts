import { s } from '@/content/build';
import type { L, Topic } from '@/content/types';
import type { VisualSpec } from '@/visuals/types';

import { canGenerate, generateQuestion, type GenQuestion } from './generator';

/** One thought of the lesson: what is said, what the board shows and, at the end, a question for the student. */
export type Beat = {
  title: L;
  say: L;
  visual?: VisualSpec;
  ask?: GenQuestion;
};

export function questionFor(topic: Topic, seed: number): GenQuestion {
  if (canGenerate(topic.id)) return generateQuestion(topic.id, seed, 'easy');
  const q = topic.questions[seed % topic.questions.length];
  return { ...q, steps: [q.explain] };
}

/** Turns the prepared content of any topic into a lesson that greets, explains, checks and sums up. */
export function buildLesson(topic: Topic, name: string, seed: number): Beat[] {
  const half = Math.ceil(topic.scenes.length / 2);
  const q = questionFor(topic, seed);
  const scenes: Beat[] = topic.scenes.map((x) => ({ title: x.title, say: x.say, visual: x.visual }));
  const [a, b] = topic.keyPoints;
  return [
    {
      title: topic.title,
      visual: { kind: 'title', text: topic.title, sub: s('Birebir ders | One-to-one lesson') },
      say: s(`Merhaba ${name}, hoş geldin! Bugün birlikte ${topic.title.tr} konusuna bakacağız. Takıldığın yerde beni durdur ve sor. | Hello ${name}, welcome! Today we look at ${topic.title.en} together. Stop me and ask whenever something is unclear.`),
    },
    ...scenes.slice(0, half),
    {
      title: s('Sıra sende | Your turn'), ask: q,
      say: { tr: `Şimdi sıra sende ${name}. ${q.text.tr}`, en: `Now it is your turn, ${name}. ${q.text.en}` },
    },
    ...scenes.slice(half),
    {
      title: s('Özet | Summary'),
      visual: { kind: 'cards', items: topic.keyPoints.slice(0, 3).map((p, i) => ({ title: s(String(i + 1)), text: p })) },
      say: s(`Kısaca toparlayalım. ${a.tr}. ${b.tr}. Bugün çok iyi çalıştın ${name}! | Let us sum up. ${a.en}. ${b.en}. You worked really well today, ${name}!`),
    },
  ];
}
