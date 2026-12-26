import fs from 'node:fs';
import path from 'node:path';

import type { TeacherId } from '@/content';
import { think } from '@/services/ai/tutor';

const ask = (teacherId: TeacherId, q: string, topicId?: string) => think(q, { teacherId, topicId, simplerCount: 0, seed: 7 });

/** The live demo depends on these exact questions, so they must never fall through to "unknown". */
describe('questions in the demo guide', () => {
  const guide = fs.readFileSync(path.join(process.cwd(), 'docs', 'DEMO_GUIDE.md'), 'utf8');
  it.each<[TeacherId, string]>([
    ['mizan', '3/4 + 1/6 kaç eder?'], ['mizan', '2/3 x 3/5'], ['mizan', "200'ün %15'i kaç?"], ['mizan', 'x + 7 = 15'],
    ['mizan', 'Paydaları neden eşitliyoruz?'], ['mizan', 'Yüzdeleri anlat'], ['mizan', 'Bir örnek çöz'],
    ['damla', 'Yoğunluk nedir?'], ['divit', 'İsim nedir?'], ['echo', 'Simple present'],
  ])('%s answers "%s"', (teacher, q) => {
    expect(guide).toContain(`\`${q}\``);
    expect(ask(teacher, q, teacher === 'mizan' ? 'm6-frac-add' : undefined).intent).not.toBe('unknown');
  });
  it('solves them correctly', () => {
    const steps = (q: string) => JSON.stringify(ask('mizan', q).blocks);
    expect(steps('3/4 + 1/6 kaç eder?')).toContain('{11/12}');
    expect(steps('2/3 x 3/5')).toContain('{2/5}');
    expect(steps("200'ün %15'i kaç?")).toContain('30');
    expect(steps('x + 7 = 15')).toContain('8');
  });
});
