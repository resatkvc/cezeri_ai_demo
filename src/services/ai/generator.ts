import { getTopic, type L, type Question } from '@/content';
import { s } from '@/content/build';
import { gcd, lcm, simplify } from '@/domain/fraction';
import { rng } from '@/domain/seed';
import type { VisualSpec } from '@/visuals/types';

export type GenQuestion = Question & { steps: L[]; visual?: VisualSpec };
export type Level = 'easy' | 'medium' | 'hard';

type Rand = { int: (a: number, b: number) => number; pick: <T>(xs: T[]) => T };
type Draft = { text: string; answer: string; wrong: string[]; steps: string[]; visual?: VisualSpec };

const fr = (n: number, d: number) => {
  const x = simplify(n, d);
  return x.d === 1 ? String(x.n) : `{${x.n}/${x.d}}`;
};
const dec = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
const span = (lv: Level, a: number, b: number, c: number) => (lv === 'easy' ? a : lv === 'medium' ? b : c);

const makers: Record<string, (r: Rand, lv: Level) => Draft> = {
  'm6-frac-basic': (r, lv) => {
    const [n, d] = r.pick([[1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [4, 7], [5, 8]]);
    const k = r.int(2, span(lv, 4, 7, 12));
    return { text: `{${n * k}/${d * k}} kesrinin en sade hâli hangisidir? | What is the simplest form of {${n * k}/${d * k}}?`, answer: `{${n}/${d}}`, wrong: [`{${d}/${n}}`, `{${n + 1}/${d}}`, `{${n}/${d + 1}}`], steps: [`${n * k} ve ${d * k} sayılarını birlikte bölen en büyük sayı ${k}. | The largest number that divides both ${n * k} and ${d * k} is ${k}.`, `${n * k} ÷ ${k} = ${n},  ${d * k} ÷ ${k} = ${d}`, `{${n * k}/${d * k}} = {${n}/${d}}`], visual: d * k <= 24 ? { kind: 'fracBars', items: [{ n: n * k, d: d * k }, { n, d }] } : undefined };
  },
  'm6-frac-add': (r, lv) => {
    const ds = lv === 'easy' ? [2, 3, 4] : lv === 'medium' ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 8];
    const b = r.pick(ds);
    const d = r.pick(ds.filter((x) => x !== b));
    let [n1, n2] = [r.int(1, b - 1), r.int(1, d - 1)];
    const minus = lv !== 'easy' && r.int(0, 1) === 1 && n1 * d !== n2 * b;
    let [d1, d2] = [b, d];
    if (minus && n1 * d2 < n2 * d1) [n1, d1, n2, d2] = [n2, d2, n1, d1];
    const m = lcm(d1, d2);
    const [x, y] = [(n1 * m) / d1, (n2 * m) / d2];
    const t = minus ? x - y : x + y;
    const op = minus ? '−' : '+';
    return {
      text: `{${n1}/${d1}} ${op} {${n2}/${d2}} işleminin sonucu kaçtır? | What is {${n1}/${d1}} ${op} {${n2}/${d2}}?`,
      answer: fr(t, m),
      wrong: [`{${minus ? Math.abs(n1 - n2) || 1 : n1 + n2}/${minus ? m : d1 + d2}}`, fr(t + 1, m), fr(Math.max(1, t - 1), m * 2)],
      steps: [`${d1} ve ${d2} için ortak payda ${m}. | The common denominator of ${d1} and ${d2} is ${m}.`, `{${n1}/${d1}} = {${x}/${m}},  {${n2}/${d2}} = {${y}/${m}}`, `{${x}/${m}} ${op} {${y}/${m}} = {${t}/${m}}`, ...(fr(t, m) !== `{${t}/${m}}` ? [`Sadeleştir: {${t}/${m}} = ${fr(t, m)} | Simplify: {${t}/${m}} = ${fr(t, m)}`] : [])],
      visual: m <= 24 && t <= m ? { kind: 'equalize', a: { n: n1, d: d1 }, b: { n: n2, d: d2 }, op: minus ? '-' : '+' } : { kind: 'formula', lines: [s(`{${n1}/${d1}} ${op} {${n2}/${d2}}`), s(`= {${x}/${m}} ${op} {${y}/${m}}`), s(`= ${fr(t, m)}`)] },
    };
  },
  'm6-frac-mul': (r, lv) => {
    const [d1, d2] = [r.int(2, span(lv, 4, 6, 9)), r.int(3, span(lv, 5, 7, 9))];
    const [n1, n2] = [r.int(1, d1 - 1), r.int(1, d2 - 1)];
    const div = lv !== 'easy' && r.int(0, 1) === 1;
    const [a, b] = div ? [n1 * d2, d1 * n2] : [n1 * n2, d1 * d2];
    const op = div ? '÷' : '×';
    return {
      text: `{${n1}/${d1}} ${op} {${n2}/${d2}} işleminin sonucu kaçtır? | What is {${n1}/${d1}} ${op} {${n2}/${d2}}?`,
      answer: fr(a, b),
      wrong: [div ? fr(n1 * n2, d1 * d2) : fr(n1 * d2, d1 * n2), fr(n1 + n2, d1 + d2), fr(a + 1, b)],
      steps: [...(div ? [`İkinci kesri ters çevir: {${n1}/${d1}} × {${d2}/${n2}} | Flip the second fraction: {${n1}/${d1}} × {${d2}/${n2}}`] : []), `Payları çarp: ${n1} × ${div ? d2 : n2} = ${a} | Multiply the numerators: ${n1} × ${div ? d2 : n2} = ${a}`, `Paydaları çarp: ${d1} × ${div ? n2 : d2} = ${b} | Multiply the denominators: ${d1} × ${div ? n2 : d2} = ${b}`, `Sonuç: {${a}/${b}} = ${fr(a, b)} | Result: {${a}/${b}} = ${fr(a, b)}`],
      visual: div ? undefined : { kind: 'fracMul', a: { n: n1, d: d1 }, b: { n: n2, d: d2 } },
    };
  },
  'm6-decimal': (r, lv) => {
    const a = r.int(11, span(lv, 49, 99, 399)) / 10;
    const b = r.int(101, span(lv, 399, 899, 2999)) / 100;
    return { text: `${dec(a)} + ${dec(b)} işleminin sonucu kaçtır? | What is ${dec(a).replace(',', '.')} + ${dec(b).replace(',', '.')}?`, answer: dec(a + b), wrong: [dec(a + b + 0.1), dec(a + b + 1), dec(Math.max(0.1, a + b - 0.09))], steps: ['Virgülleri alt alta gelecek biçimde yaz. | Line up the decimal points.', `${dec(a)}0 + ${dec(b)} | ${dec(a).replace(',', '.')}0 + ${dec(b).replace(',', '.')}`, `= ${dec(a + b)}`] };
  },
  'm6-percent': (r, lv) => {
    const p = r.pick(lv === 'easy' ? [10, 20, 50] : lv === 'medium' ? [15, 20, 25, 30, 40] : [12, 35, 45, 60, 75]);
    const n = r.int(2, 12) * (lv === 'easy' ? 50 : 100) * (p % 5 ? 1 : 1);
    const v = (n * p) / 100;
    const off = r.int(0, 1) === 1;
    const ans = off ? n - v : v;
    return {
      text: off ? `${n} liralık ürün %${p} indirimle kaç lira olur? | An item costs ${n} lira. What is the price after a ${p}% discount?` : `${n} sayısının %${p} kadarı kaçtır? | What is ${p}% of ${n}?`,
      answer: dec(ans),
      wrong: [dec(off ? v : n - v), dec(ans + n / 10), dec(off ? n + v : p)],
      steps: [`${n} ÷ 100 = ${dec(n / 100)}`, `${dec(n / 100)} × ${p} = ${dec(v)}`, ...(off ? [`Yeni fiyat: ${n} − ${dec(v)} = ${dec(ans)} | New price: ${n} − ${dec(v).replace(',', '.')} = ${dec(ans).replace(',', '.')}`] : [])],
      visual: { kind: 'grid100', p },
    };
  },
  'm6-ratio': (r, lv) => {
    const [a, b] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]);
    const k = r.int(2, span(lv, 3, 5, 9));
    return { text: `Bir kutuda ${a * k} sarı, ${b * k} mavi kalem var. Sarıların mavilere oranı nedir? | A box has ${a * k} yellow and ${b * k} blue pens. What is the ratio of yellow to blue?`, answer: `{${a}/${b}}`, wrong: [`{${b}/${a}}`, `{${a}/${a + b}}`, `{${a + 1}/${b}}`], steps: [`Sırayı koru: sarı / mavi = {${a * k}/${b * k}} | Keep the order: yellow / blue = {${a * k}/${b * k}}`, `${k} ile sadeleştir: {${a}/${b}} | Simplify by ${k}: {${a}/${b}}`], visual: a * k <= 8 && b * k <= 8 ? { kind: 'ratio', a: a * k, b: b * k, names: [s('Sarı | Yellow'), s('Mavi | Blue')] } : undefined };
  },
  'm6-algebra': (r, lv) => {
    const x = r.int(2, span(lv, 9, 12, 20));
    const k = lv === 'easy' ? 1 : r.int(2, 5);
    const c = r.int(1, 15);
    const left = `${k > 1 ? k : ''}x + ${c}`;
    return { text: `${left} = ${k * x + c} ise x kaçtır? | If ${left} = ${k * x + c}, what is x?`, answer: String(x), wrong: [String(x + c), String(k * x), String(x + 1)], steps: [`İki yandan ${c} çıkar: ${k > 1 ? k : ''}x = ${k * x} | Take ${c} from both sides: ${k > 1 ? k : ''}x = ${k * x}`, ...(k > 1 ? [`İki yanı ${k} ile böl: x = ${x} | Divide both sides by ${k}: x = ${x}`] : []), `Kontrol: ${k > 1 ? `${k} × ` : ''}${x} + ${c} = ${k * x + c} | Check: ${k > 1 ? `${k} × ` : ''}${x} + ${c} = ${k * x + c}`], visual: { kind: 'balance', left, right: String(k * x + c) } };
  },
  'm6-angles': (r) => {
    const sup = r.int(0, 1) === 1;
    const a = sup ? r.int(4, 34) * 5 : r.int(2, 16) * 5;
    const t = sup ? 180 : 90;
    return { text: `${a}° açının ${sup ? 'bütünleri' : 'tümleri'} kaç derecedir? | What is the ${sup ? 'supplement' : 'complement'} of a ${a}° angle?`, answer: `${t - a}°`, wrong: [`${sup ? Math.abs(90 - a) || 45 : 180 - a}°`, `${t - a + 10}°`, `${a === t - a ? a + 5 : a}°`], steps: [`${sup ? 'Bütünler' : 'Tümler'} açıların toplamı ${t}° | ${sup ? 'Supplementary' : 'Complementary'} angles add up to ${t}°`, `${t} − ${a} = ${t - a}`], visual: { kind: 'angles', degs: [{ deg: a, name: s('Verilen | Given') }, { deg: t - a, name: sup ? s('Bütünleri | Supplement') : s('Tümleri | Complement') }] } };
  },
  'm6-area': (r, lv) => {
    const b = r.int(3, span(lv, 8, 12, 18));
    const h = r.int(1, span(lv, 4, 6, 9)) * 2;
    const tri = r.int(0, 1) === 1;
    const v = tri ? (b * h) / 2 : b * h;
    return { text: `Tabanı ${b} cm, yüksekliği ${h} cm olan ${tri ? 'üçgenin' : 'paralelkenarın'} alanı kaç cm²’dir? | A ${tri ? 'triangle' : 'parallelogram'} has base ${b} cm and height ${h} cm. What is its area in cm²?`, answer: String(v), wrong: [String(tri ? b * h : (b * h) / 2), String(b + h), String(v + b)], steps: [`Alan = taban × yükseklik${tri ? ' ÷ 2' : ''} | Area = base × height${tri ? ' ÷ 2' : ''}`, `${b} × ${h}${tri ? ' ÷ 2' : ''} = ${v}`], visual: { kind: 'area', shape: tri ? 'triangle' : 'parallelogram', b, h } };
  },
  'm6-mean': (r, lv) => {
    const n = lv === 'easy' ? 3 : 4;
    const m = r.int(4, span(lv, 9, 20, 60));
    const e = r.int(1, 3);
    const xs = n === 3 ? [m - e, m, m + e] : [m - e, m + e, m - 1, m + 1];
    return { text: `${xs.join(', ')} sayılarının ortalaması kaçtır? | What is the mean of ${xs.join(', ')}?`, answer: String(m), wrong: [String(m * n), String(m + 1), String(Math.max(...xs) + 1)], steps: [`Topla: ${xs.join(' + ')} = ${m * n} | Add: ${xs.join(' + ')} = ${m * n}`, `${m * n} ÷ ${n} = ${m}`], visual: { kind: 'mean', values: xs } };
  },
  'm6-prob': (r, lv) => {
    const [a, b] = [r.int(1, span(lv, 3, 5, 8)), r.int(2, span(lv, 5, 7, 12))];
    return { text: `Torbada ${a} kırmızı, ${b} mavi top var. Kırmızı çekme olasılığı kaçtır? | A bag has ${a} red and ${b} blue balls. What is the probability of drawing red?`, answer: fr(a, a + b), wrong: [fr(a, b), fr(b, a + b), fr(1, a + b + 1)], steps: [`Tüm toplar: ${a} + ${b} = ${a + b} | All balls: ${a} + ${b} = ${a + b}`, `İstenen: ${a} | Wanted: ${a}`, `Olasılık = {${a}/${a + b}}${fr(a, a + b) === `{${a}/${a + b}}` ? '' : ` = ${fr(a, a + b)}`} | Probability = {${a}/${a + b}}${fr(a, a + b) === `{${a}/${a + b}}` ? '' : ` = ${fr(a, a + b)}`}`], visual: { kind: 'spinner', parts: a + b, fav: a } };
  },
  'm7-integers': (r) => {
    const [a, b] = [-r.int(2, 9), r.int(1, 9)];
    return { text: `(${a}) + ${b} kaçtır? | What is (${a}) + ${b}?`.replace(/-/g, '−'), answer: String(a + b).replace('-', '−'), wrong: [String(b - a), String(a - b).replace('-', '−'), String(a + b - 1).replace('-', '−')], steps: [`Sayı doğrusunda −${-a} noktasından ${b} adım sağa git. | Start at −${-a} on the number line and move ${b} steps right.`, `= ${String(a + b).replace('-', '−')}`], visual: { kind: 'numberLine', from: Math.min(a, a + b) - 1, to: Math.max(1, a + b + 1), points: [a, a + b] } };
  },
};

/** Removes duplicates and tops up with neighbours so there are always four different options. */
function fillOptions(answer: string, wrong: string[]): string[] {
  const out = [answer];
  for (const w of wrong) if (!out.includes(w)) out.push(w);
  for (let k = 2; out.length < 4; k++) {
    const m = answer.match(/^\{(\d+)\/(\d+)\}$/);
    const c = m ? `{${Number(m[1]) + k}/${m[2]}}` : answer.replace(/\d+/, (x) => String(Number(x) + k));
    if (!out.includes(c)) out.push(c);
  }
  return out.slice(0, 4);
}

export const canGenerate = (topicId: string) => topicId in makers;

/** Creates a new question for a topic. Topics without a formula reuse their curated bank. */
export function generateQuestion(topicId: string, seed: number, level: Level = 'medium'): GenQuestion {
  const next = rng(seed);
  const r: Rand = { int: (a, b) => a + Math.floor(next() * (b - a + 1)), pick: (xs) => xs[Math.floor(next() * xs.length)] };
  const make = makers[topicId];
  if (!make) {
    const bank = getTopic(topicId)?.questions ?? [];
    const q = bank[seed % bank.length];
    return { ...q, steps: [q.explain] };
  }
  const d = make(r, level);
  const opts = fillOptions(d.answer, d.wrong);
  const shift = r.int(0, 3);
  const order = [0, 1, 2, 3].map((i) => (i + shift) % 4);
  const steps = d.steps.map(s);
  return { id: `gen-${topicId}-${seed}`, topicId, text: s(d.text), options: order.map((i) => s(opts[i])), answer: order.indexOf(0), explain: { tr: steps.map((x) => x.tr).join(' → '), en: steps.map((x) => x.en).join(' → ') }, steps, visual: d.visual };
}

export function generateSet(topicId: string, count: number, level: Level, seed: number): GenQuestion[] {
  const out: GenQuestion[] = [];
  const max = canGenerate(topicId) ? count : Math.min(count, getTopic(topicId)?.questions.length ?? 0);
  for (let i = 0; out.length < max && i < count * 12; i++) {
    const q = generateQuestion(topicId, seed + i, level);
    if (!out.some((x) => x.text.tr === q.text.tr)) out.push(q);
  }
  return out;
}
export { gcd };
