import { getSubject, subjects, topics, units } from '@/content';
import { fractionWords, sentences, speakable } from '@/domain/speech';

describe('curriculum', () => {
  it('has unique ids and valid references', () => {
    expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
    for (const t of topics) {
      expect(getSubject(t.subjectId)).toBeDefined();
      expect(units.find((u) => u.id === t.unitId)?.subjectId).toBe(t.subjectId);
    }
  });
  it('is complete in both languages', () => {
    const texts = topics.flatMap((t) => [t.title, t.goal, t.summary, t.simple, ...t.keyPoints, t.example.question, ...t.example.steps, ...t.scenes.flatMap((x) => [x.title, x.say]), ...t.questions.flatMap((q) => [q.text, q.explain, ...q.options])]);
    for (const x of texts) {
      expect(x.tr.length).toBeGreaterThan(0);
      expect(x.en.length).toBeGreaterThan(0);
      expect(x.tr + x.en).not.toContain('|');
    }
  });
  it('has four different options and one answer per question', () => {
    for (const q of topics.flatMap((t) => t.questions)) {
      expect(new Set(q.options.map((o) => o.tr)).size).toBe(4);
      expect(new Set(q.options.map((o) => o.en)).size).toBe(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
    }
  });
  it('spreads correct answers over all positions', () => {
    const at = [0, 0, 0, 0];
    topics.flatMap((t) => t.questions).forEach((q) => at[q.answer]++);
    expect(Math.min(...at)).toBeGreaterThan(8);
  });
  it('gives every subject a free topic and grade 6 maths the deepest coverage', () => {
    for (const x of subjects) expect(topics.some((t) => t.subjectId === x.id && t.free)).toBe(true);
    expect(topics.filter((t) => t.subjectId === 'math' && t.grade === 6).length).toBeGreaterThanOrEqual(10);
  });
});

describe('speech text', () => {
  it('reads fractions the way a teacher would', () => {
    expect(fractionWords('3', '4', 'tr')).toBe('dörtte üç');
    expect(fractionWords('5', '12', 'tr')).toBe('on ikide beş');
    expect(fractionWords('1', '2', 'en')).toBe('one half');
    expect(fractionWords('3', '4', 'en')).toBe('3 quarters');
  });
  it('replaces symbols with words', () => {
    expect(speakable('{1/2} + {1/3} = {5/6}', 'tr')).toBe('ikide bir artı üçte bir eşittir altıda beş');
    expect(speakable('8 × 5 = 40 cm²', 'en')).toBe('8 times 5 equals 40 square centimetres');
    expect(speakable('%25', 'tr')).toBe('yüzde 25');
    expect(speakable('−3', 'en')).toBe('minus 3');
  });
  it('does not split decimals into sentences', () => {
    expect(sentences('It is 3.25. Good!')).toEqual(['It is 3.25.', 'Good!']);
  });
});
