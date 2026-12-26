import { strings } from '@/i18n/strings';

const vars = (x: string) => (x.match(/\{\{\w+\}\}/g) ?? []).sort();

it('every text exists in both languages with the same variables', () => {
  for (const [key, [tr, en]] of Object.entries(strings)) {
    expect([key, tr.length > 0, en.length > 0]).toEqual([key, true, true]);
    expect([key, vars(tr)]).toEqual([key, vars(en)]);
  }
});
