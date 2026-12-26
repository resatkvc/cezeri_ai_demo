import { topics } from '@/content';
import { sentences } from '@/domain/speech';
import { buildLesson } from '@/services/ai/lesson';
import { think } from '@/services/ai/tutor';
import { voiceProgress } from '@/services/voice';

jest.mock('expo-speech', () => ({}));

describe('lessons', () => {
  it('greets by name, asks one question and sums up in both languages for every topic', () => {
    for (const t of topics) {
      const b = buildLesson(t, 'Elif', 11);
      expect(b[0].say.tr).toContain('Elif');
      expect(b[0].say.en).toContain('Elif');
      expect(b.filter((x) => x.ask).length).toBeGreaterThanOrEqual(1);
      for (const x of b) {
        expect(sentences(x.say.tr).length).toBeGreaterThan(0);
        expect(sentences(x.say.en).length).toBeGreaterThan(0);
        if (x.ask) expect(x.ask.steps.length).toBeGreaterThan(0);
      }
    }
  });

  it('explains differently every time the student does not understand', () => {
    const texts = [0, 1, 2, 3].map((n) => think('Anlamadım', { teacherId: 'mizan', topicId: 'm6-frac-add', simplerCount: n, seed: 100 + n * 37 }).say.tr);
    expect(new Set(texts).size).toBe(4);
  });
});

it('measures how far the voice has come', () => {
  expect(voiceProgress({ index: 1, total: 4, at: 1000, ms: 1000 }, 1500)).toBeCloseTo(0.375);
  expect(voiceProgress({ index: 3, total: 4, at: 1000, ms: 1000 }, 9000)).toBe(1);
});

describe('the fractions model lesson', () => {
  const topic = topics.find((t) => t.id === 'm6-frac-add')!;
  const beats = buildLesson(topic, 'Elif', 11);

  it('grows one pizza picture and asks two questions', () => {
    const cut = beats.find((b) => b.to !== undefined)!;
    expect(cut.visual).toMatchObject({ kind: 'pizzas' });
    expect(cut.to).toBeLessThan(1);
    expect(beats.filter((b) => b.ask)).toHaveLength(2);
    expect(beats[0].ask).toBeUndefined();
  });

  it('answers why denominators are made equal with pizza and a check question', () => {
    const r = think('Paydaları neden eşitliyoruz?', { teacherId: 'mizan', topicId: 'm6-frac-add', simplerCount: 0, seed: 5 });
    expect(r.intent).toBe('why');
    expect(r.blocks.map((b) => b.t)).toEqual(['text', 'visual', 'quiz']);
    expect(r.say.tr).toContain('pizza');
    const quiz = r.blocks.find((b) => b.t === 'quiz')!;
    if (quiz.t !== 'quiz') throw new Error('no quiz');
    expect(quiz.q.options[quiz.q.answer].tr).toBe('Dörtte bir');
    expect(quiz.q.steps.length).toBeGreaterThan(0);
  });
});
