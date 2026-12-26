import type { Lang } from '@/content/types';

const TR_ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TR_TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const TR_LOC: Record<string, string> = {
  iki: 'de', üç: 'te', dört: 'te', beş: 'te', altı: 'da', yedi: 'de', sekiz: 'de', dokuz: 'da', bir: 'de',
  on: 'da', yirmi: 'de', otuz: 'da', kırk: 'ta', elli: 'de', altmış: 'ta', yetmiş: 'te', seksen: 'de', doksan: 'da', yüz: 'de',
};
const EN_ORD: Record<number, string> = { 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth', 15: 'fifteenth', 20: 'twentieth', 100: 'hundredth' };

function trNumber(n: number): string {
  if (n === 100) return 'yüz';
  return [TR_TENS[Math.floor(n / 10)], TR_ONES[n % 10]].filter(Boolean).join(' ');
}

export function fractionWords(n: string, d: string, lang: Lang): string {
  const [a, b] = [Number(n), Number(d)];
  const plain = Number.isInteger(a) && Number.isInteger(b) && a > 0 && b > 1 && b <= 100;
  if (lang === 'tr') {
    if (!plain) return `${n} bölü ${d}`;
    const w = trNumber(b);
    return `${w}${TR_LOC[w.split(' ').pop()!]} ${a <= 99 ? trNumber(a) : a}`;
  }
  if (!plain) return `${n} over ${d}`;
  if (b === 2) return a === 1 ? 'one half' : `${a} halves`;
  return EN_ORD[b] ? `${a} ${EN_ORD[b]}${a > 1 ? 's' : ''}` : `${a} over ${b}`;
}

/** Turns on-screen maths notation into words a text-to-speech voice reads naturally. */
export function speakable(text: string, lang: Lang): string {
  const tr = lang === 'tr';
  const say = (t: string, e: string) => ` ${tr ? t : e} `;
  return text
    .replace(/\{([^/}]+)\/([^}]+)\}/g, (_, n, d) => fractionWords(n.trim(), d.trim(), lang))
    .replace(/\b(\d+)\/(\d+)\b/g, (_, n, d) => fractionWords(n, d, lang))
    .replace(/%(\d+(?:[.,]\d+)?)/g, (_, n) => (tr ? `yüzde ${n}` : `${n} percent`))
    .replace(/(\d)%/g, (_, n) => (tr ? `${n} yüzde` : `${n} percent`))
    .replace(tr ? /(\d),(\d+)/g : /(\d)\.(\d+)/g, (_, whole, part) => (tr ? `${whole} virgül ${part.replace(/^0+(?=\d)/, (z: string) => 'sıfır '.repeat(z.length))}` : `${whole} point ${[...part].join(' ')}`))
    .replace(/g\/cm³/g, tr ? 'gram bölü santimetreküp' : 'grams per cubic centimetre')
    .replace(/cm²/g, tr ? 'santimetrekare' : 'square centimetres')
    .replace(/cm³/g, tr ? 'santimetreküp' : 'cubic centimetres')
    .replace(/\bcm\b/g, tr ? 'santimetre' : 'centimetres')
    .replace(/°/g, tr ? ' derece' : ' degrees')
    .replace(/×/g, say('çarpı', 'times'))
    .replace(/÷/g, say('bölü', 'divided by'))
    .replace(/=/g, say('eşittir', 'equals'))
    .replace(/(^|[\s(])[−-](?=\d)/g, (_, p) => `${p}${tr ? 'eksi' : 'minus'} `)
    .replace(/\s[−]\s/g, say('eksi', 'minus'))
    .replace(/\s\+\s/g, say('artı', 'plus'))
    .replace(/→/g, ', ')
    .replace(/[“”"()*_•]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s([.,!?])/g, '$1')
    .trim();
}

/** Splits narration into caption-sized sentences. */
export const sentences = (text: string): string[] => text.replace(/([.!?…]+)\s+/g, '$1\n').split('\n').map((x) => x.trim()).filter(Boolean);

/** How far the current speech has come, 0 to 1. Inside a sentence it is estimated from the expected length. */
export const voiceProgress = (v: { index: number; total: number; at: number; ms: number }, now: number) => (v.index + Math.min(1, Math.max(0, (now - v.at) / v.ms))) / v.total;
