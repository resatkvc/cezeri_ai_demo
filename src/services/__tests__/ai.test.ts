import { teachers, topics } from '@/content';
import { DEMO, seedAssignments, seedAttempts, seedUsers } from '@/domain/seed';
import { lessonPlan, parentAssistant } from '@/services/ai/assistants';
import { canGenerate, generateQuestion, generateSet, type Level } from '@/services/ai/generator';
import { solve } from '@/services/ai/solver';
import { judge, starterQuestions, think } from '@/services/ai/tutor';
import type { TutorContext } from '@/services/ai/types';

const ctx = (p: Partial<TutorContext> = {}): TutorContext => ({ teacherId: 'mizan', simplerCount: 0, seed: 7, ...p });

describe('tutor intents', () => {
  it.each([
    ['Kesirler nedir?', 'define', 'm6-frac-basic'],
    ['What are fractions?', 'define', 'm6-frac-basic'],
    ['Paydaları neden eşitliyoruz?', 'why', 'm6-frac-add'],
    ['PAYDALARI NEDEN EŞİTLİYORUZ', 'why', 'm6-frac-add'],
    ['Why do we need a common denominator?', 'why', 'm6-frac-add'],
    ['yuzdeler nedir', 'define', 'm6-percent'],
  ])('%s', (text, intent, topicId) => {
    expect(think(text, ctx())).toMatchObject({ intent, topicId });
  });
  it.each([
    ['Bu soruyu adım adım çözer misin?', 'steps'],
    ['Daha basit anlatır mısın?', 'simpler'],
    ['Bana benzer bir soru sor.', 'similar'],
    ['Bu konuyu tekrar anlat.', 'repeat'],
    ['Bir örnek verir misin?', 'example'],
    ['Can you solve this step by step?', 'steps'],
    ['Can you explain it more simply?', 'simpler'],
    ['Ask me a similar question.', 'similar'],
    ['Explain this topic again.', 'repeat'],
  ])('stays on the current topic: %s', (text, intent) => {
    expect(think(text, ctx({ topicId: 'm6-frac-add' }))).toMatchObject({ intent, topicId: 'm6-frac-add' });
  });
  it('explains the last question when asked for steps', () => {
    const q = generateQuestion('m6-algebra', 3);
    expect(think('Bu soruyu adım adım çözer misin?', ctx({ topicId: 'm6-frac-add', lastQuestion: q })).topicId).toBe('m6-algebra');
  });
  it('is honest about being simulated and about its limits', () => {
    expect(JSON.stringify(think('Sen kimsin?', ctx()).blocks)).toContain('demo');
    expect(think('Bugün hava nasıl olacak?', ctx()).intent).toBe('unknown');
  });
  it('answers every suggested starter question in both languages', () => {
    for (const p of teachers) for (const q of starterQuestions(p.id)) for (const text of [q.tr, q.en]) expect([text, think(text, ctx({ teacherId: p.id })).intent]).not.toEqual([text, 'unknown']);
  });
  it('reacts to right and wrong answers', () => {
    const q = generateQuestion('m6-percent', 5);
    expect(judge(q, q.answer).intent).toBe('right');
    expect(judge(q, (q.answer + 1) % 4).blocks.some((b) => b.t === 'steps')).toBe(true);
  });
});

describe('solver', () => {
  it.each([
    ['1/2 + 1/3 kaç eder?', '{5/6}'], ['3/4 - 1/2', '{1/4}'], ['2/3 x 3/4', '{1/2}'], ['3/4 ÷ 1/8', '6'], ['1/4 - 3/4', '{−1/2}'],
    ["240'ın %25'i kaç?", '60'], ['240 sayısının %15 kadarı kaçtır?', '36'], ['What is 15% of 240?', '36'], ['x + 3 = 10', 'x = 7'], ['2x - 4 = 10', 'x = 7'], ['3x = 12', 'x = 4'],
    ['12/18 kesrini sadeleştir', '{2/3}'], ['12 * 5', '60'], ['7,5 + 2,25', '9,75'], ['5 - 8', '−3'],
  ])('%s = %s', (text, result) => expect(solve(text)?.result).toBe(result));
  it('ignores plain text and division by zero', () => {
    expect(solve('Kesirler nedir?')).toBeNull();
    expect(solve('5 ÷ 0')).toBeNull();
    expect(solve('1/0 + 1/2')).toBeNull();
  });
});

describe('question generator', () => {
  const value = (x: string) => {
    const f = x.match(/^\{(\d+)\/(\d+)\}$/);
    return f ? Number(f[1]) / Number(f[2]) : Number(x.replace(',', '.').replace('−', '-').replace('°', ''));
  };
  it.each(topics.filter((t) => canGenerate(t.id)).map((t) => t.id))('%s: one correct answer among four different values', (id) => {
    for (const lv of ['easy', 'medium', 'hard'] as Level[])
      for (let k = 0; k < 150; k++) {
        const q = generateQuestion(id, k * 13 + 1, lv);
        const vals = q.options.map((o) => value(o.tr));
        const right = vals[q.answer];
        expect([q.text.tr, q.options.map((o) => o.tr), Number.isFinite(right)]).toEqual([q.text.tr, q.options.map((o) => o.tr), true]);
        expect([q.text.tr, q.options.map((o) => o.tr), vals.filter((v) => Math.abs(v - right) < 1e-9).length]).toEqual([q.text.tr, q.options.map((o) => o.tr), 1]);
      }
  });
  it('agrees with the solver', () => {
    for (let k = 0; k < 80; k++) {
      const q = generateQuestion('m6-frac-add', k, 'hard');
      expect(solve(q.text.en.replace(/[{}]/g, ''))?.result).toBe(q.options[q.answer].tr);
    }
  });
  it('creates sets without repeats', () => {
    const set = generateSet('m6-ratio', 8, 'medium', 1);
    expect(new Set(set.map((q) => q.text.tr)).size).toBe(8);
    expect(generateSet('s6-force', 10, 'medium', 1)).toHaveLength(4);
  });
});

describe('assistants', () => {
  const now = Date.now();
  const users = seedUsers();
  const snap = { child: users.find((u) => u.id === DEMO.student)!, attempts: seedAttempts(users, now), assignments: seedAssignments(now), now };
  it('names the weak topic from real demo data', () => {
    expect(parentAssistant('Hangi konularda eksiği var?', snap).items?.[0].tr).toContain('Yüzdeler');
    expect(parentAssistant('Is homework getting done?', snap).items).toHaveLength(2);
    expect(parentAssistant('Matematik nasıl?', snap).text.tr).toContain('Matematik');
  });
  it('lesson plan minutes always add up', () => {
    for (const m of [30, 40, 80]) for (const f of ['balanced', 'practice', 'discovery'] as const) expect(lessonPlan('m6-frac-add', m, f, 'x', 0).sections.reduce((a, b) => a + (b.minutes ?? 0), 0)).toBe(m);
  });
});

it('answers without an extra check line', () => {
  for (const q of ['12 + 30', '45 - 12', '6 x 7', '48 ÷ 6', 'x + 7 = 15', '2x + 3 = 11']) {
    const all = JSON.stringify(solve(q)?.steps);
    expect(all).toBeDefined();
    expect(all).not.toMatch(/kontrol|check|inverse/i);
  }
});
