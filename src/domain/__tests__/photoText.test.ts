import { mergeReadings, tidyReading } from '@/domain/photoText';

/** The strings are real readings of test photos made with media-pipeline/ocr.mjs. */
describe('reading a question from a photo', () => {
  it('takes words from the Turkish reader and signs from the English one', () => {
    expect(mergeReadings('3/4 * 1/6 kaç eder?\n', '3/4 + 1/6 kac eder?\n', '')).toBe('3/4 + 1/6 kaç eder?');
    expect(mergeReadings("3. 200'ün W15'i kaçtır?", "3- 200'tin %15'i kactir?", '')).toContain("%15'i kaçtır?");
    expect(mergeReadings('12x8-—?', '12x8=?', '')).toBe('12x8=?');
    expect(mergeReadings('Bir örnekle açıklayınız.', 'Bir 6rnekle aciklayiniz.', '')).toBe('Bir örnekle açıklayınız.');
  });
  it('uses the joint reading when the two do not line up', () => {
    expect(mergeReadings('5)x4-7215iseX kaçtır?', '5)x+7=15 isex kactir?', '5)x+7=15 isex kactir?')).toBe('5)x+7=15 isex kactir?');
  });
  it('makes it look like a typed question', () => {
    expect(tidyReading('5)x+7=15 isex kactir?', 'tr')).toBe('x + 7 = 15 ise x kaçtır?');
    expect(tidyReading('Yoğunluk nedir? Bir örnekle\naçıklayınız.\n', 'tr')).toBe('Yoğunluk nedir? Bir örnekle açıklayınız.');
    expect(tidyReading('12x8=?', 'tr')).toBe('12 × 8 = ?');
    expect(tidyReading('3/4 + 1/6 kaç eder?', 'tr')).toBe('3/4 + 1/6 kaç eder?');
    expect(tidyReading('Ifx + 7 = 15, what is x?', 'en')).toBe('If x + 7 = 15, what is x?');
    expect(tidyReading('2) What is 3/4 + 1/6?', 'en')).toBe('What is 3/4 + 1/6?');
  });
  it('returns nothing for a photo without text', () => {
    expect(tidyReading(' —\n .. \n', 'tr')).toBe('');
  });
});
