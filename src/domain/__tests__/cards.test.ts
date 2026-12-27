import { topics } from '@/content';
import { cardsOf } from '@/domain/cards';

it.each(topics.map((t) => [t.id, t] as const))('%s has cards that work without options', (_, topic) => {
  const list = cardsOf(topic);
  expect(list.length).toBeGreaterThanOrEqual(3);
  expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
  for (const x of list) {
    expect(x.front.tr).not.toMatch(/^Hangi/);
    expect(x.front.en).not.toMatch(/^Which (of these|sentence)\b/);
    for (const side of [x.front, x.back]) expect(side.tr && side.en).toBeTruthy();
  }
});
