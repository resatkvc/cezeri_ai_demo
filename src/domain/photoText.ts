import type { Lang } from '@/content/types';

const lines = (t: string) => t.replace(/[ \t]+/g, ' ').split('\n').map((x) => x.trim()).filter((x) => /[\p{L}\d]/u.test(x));
const mathy = (w: string) => /\d/.test(w) || !/\p{L}{2}/u.test(w);

/**
 * Joins two readings of the same photo: the Turkish reader knows ç, ğ and ı, the English one is better at signs and digits.
 * When the readings do not line up word by word, the reading made with both languages together is used.
 */
export function mergeReadings(tr: string, en: string, both: string): string {
  const [a, b] = [lines(tr).join('\n').split(/\s+/), lines(en).join('\n').split(/\s+/)];
  if (a.length !== b.length) return both;
  return a.map((w, i) => (mathy(w) ? b[i] : w)).join(' ');
}

/** Makes a reading look like a typed question: one line, no question number, usual signs and spaces. */
export function tidyReading(text: string, lang: Lang): string {
  let t = lines(text).join(' ')
    .replace(/[‘’`´]/g, "'")
    .replace(/^(?:soru|question)?\s*\d{1,2}\s*[).:-]\s*(?=\S)/i, '')
    .replace(/(\d)\s*[xX×]\s*(?=\d)/g, '$1 × ')
    .replace(/(\d)\s*÷\s*(?=\d)/g, '$1 ÷ ')
    .replace(/([\p{L}\d)])\s*\+\s*(?=[\p{L}\d(])/gu, '$1 + ')
    .replace(/\s*=\s*/g, ' = ')
    .replace(/\s+\?/g, '?')
    .replace(/=\?/g, '= ?');
  if (lang === 'tr') t = t.replace(/\b(ise)([xyn])\b/gi, '$1 $2').replace(/\bisleminin\b/g, 'işleminin').replace(/\bkactir\b/g, 'kaçtır').replace(/\bkac\b/g, 'kaç');
  else t = t.replace(/\b(if)([xyn])\b/gi, '$1 $2');
  return t.replace(/\s+/g, ' ').trim().slice(0, 220);
}
