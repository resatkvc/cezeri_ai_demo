/**
 * Speech recognisers write maths either with signs ("3 / 4 + 1 / 6") or in words ("üç bölü dört artı bir bölü altı").
 * This turns the words into signs, so both reach the solver in the same form.
 */
const TR: Record<string, number> = { sıfır: 0, bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90, yüz: 100, bin: 1000 };
const EN: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 };
const WORDS: Record<string, number> = { ...TR, ...EN };
/** "dörtte üç" is 3/4: the bottom comes first. */
const TR_PART: Record<string, number> = { ikide: 2, üçte: 3, dörtte: 4, beşte: 5, altıda: 6, yedide: 7, sekizde: 8, dokuzda: 9, onda: 10, yüzde: 100 };
const EN_PART: Record<string, number> = { half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4, fourth: 4, fourths: 4, fifth: 5, fifths: 5, sixth: 6, sixths: 6, eighth: 8, eighths: 8, tenth: 10, tenths: 10 };
const SIGNS: [RegExp, string][] = [
  [/^(artı|plus)$/, '+'],
  [/^(eksi|minus)$/, '-'],
  [/^(çarpı|kere|times)$/, 'x'],
  [/^(bölü|over)$/, '/'],
  [/^(eşittir|eşit|equals)$/, '='],
];
const sign = (w: string) => SIGNS.find(([re]) => re.test(w))?.[1];

/** "kırk beş" → 45, "yüz yirmi" → 120, "two hundred" → 200 */
function value(words: string[]): number {
  let total = 0;
  let part = 0;
  for (const w of words) {
    const v = WORDS[w];
    if (v === 1000) { total += (part || 1) * 1000; part = 0; } else if (v === 100) part = (part || 1) * 100;
    else part += v;
  }
  return total + part;
}

export function spokenMath(text: string): string {
  const words = text.toLocaleLowerCase('tr').replace(/divided by/g, 'bölü').replace(/multiplied by/g, 'çarpı').split(/\s+/).filter(Boolean);
  const clean = words.map((w) => w.replace(/[?.!,]+$/, ''));
  const fraction = clean.some((w, i) => (w in TR_PART && w !== 'yüzde' && (clean[i + 1] in TR || /^\d+$/.test(clean[i + 1] ?? ''))) || (w in EN_PART && i > 0 && clean[i - 1] in EN));
  // Ordinary sentences keep their words: "bir örnek çöz" is not a sum.
  if (!clean.some(sign) && !(fraction && /[+\-x×÷*/=]/.test(text))) return text;
  const out: string[] = [];
  for (let i = 0; i < clean.length; ) {
    const w = clean[i];
    if (w in TR_PART && w !== 'yüzde' && clean[i + 1] in TR) { out.push(`${TR[clean[i + 1]]}/${TR_PART[w]}`); i += 2; continue; }
    if (w in EN && clean[i + 1] in EN_PART) { out.push(`${EN[w]}/${EN_PART[clean[i + 1]]}`); i += 2; continue; }
    if (w in WORDS) {
      let j = i;
      while (j < clean.length && clean[j] in WORDS) j++;
      out.push(String(value(clean.slice(i, j))));
      i = j;
      continue;
    }
    out.push(sign(w) ?? words[i]);
    i++;
  }
  return out.join(' ');
}
