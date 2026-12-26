import type { L } from '@/content';
import { s } from '@/content/build';
import { gcd, lcm, simplify } from '@/domain/fraction';
import type { VisualSpec } from '@/visuals/types';

export type Solution = { topicId: string; question: L; steps: L[]; visual?: VisualSpec; result: string };

const show = (n: number, d: number) => {
  const x = simplify(n, d);
  return x.d === 1 ? String(x.n).replace('-', '−') : `{${String(x.n).replace('-', '−')}/${x.d}}`;
};
const num = (v: number) => String(Math.round(v * 1000) / 1000).replace('.', ',').replace('-', '−');

/** Really solves the simple expressions pupils type: fractions, percentages, one-step equations and arithmetic. */
export function solve(input: string): Solution | null {
  const t = input.toLowerCase().replace(/[−–]/g, '-').replace(/[x×*](?=\s*[\d(])/g, (m, i: number, all: string) => (/[\d)/]\s*$/.test(all.slice(0, i)) ? '*' : m)).replace(/(\d),(\d)/g, '$1.$2');

  let m = t.match(/(\d{1,4})\s*\/\s*(\d{1,4})\s*([+\-*÷:])\s*(\d{1,4})\s*\/\s*(\d{1,4})/);
  if (m) {
    const [a, b, c, d] = [m[1], m[2], m[4], m[5]].map(Number);
    if (!b || !d || (!c && /[÷:]/.test(m[3]))) return null;
    const op = m[3] === '*' ? '×' : m[3] === '-' ? '−' : m[3] === '+' ? '+' : '÷';
    const q = s(`{${a}/${b}} ${op} {${c}/${d}}`);
    if (op === '+' || op === '−') {
      const k = lcm(b, d);
      const [x, y] = [(a * k) / b, (c * k) / d];
      const r = op === '+' ? x + y : x - y;
      const res = show(r, k);
      return {
        topicId: 'm6-frac-add', question: q, result: res,
        steps: [
          b === d ? s('Paydalar zaten eşit, harika! | The denominators are already equal, great!') : s(`Paydaları eşitle: ${b} ve ${d} için ortak payda ${k}. | Find a common denominator: for ${b} and ${d} it is ${k}.`),
          ...(b === d ? [] : [s(`{${a}/${b}} = {${x}/${k}},  {${c}/${d}} = {${y}/${k}}`)]),
          s(`Payları ${op === '+' ? 'topla' : 'çıkar'}: ${x} ${op} ${y} = ${num(r)} | ${op === '+' ? 'Add' : 'Subtract'} the numerators: ${x} ${op} ${y} = ${num(r)}`),
          s(`Sonuç: ${res} | Result: ${res}`),
        ],
        visual: b !== d && k <= 24 && r > 0 && r <= k && a <= b && c <= d ? { kind: 'equalize', a: { n: a, d: b }, b: { n: c, d }, op: op === '+' ? '+' : '-' } : undefined,
      };
    }
    const div = op === '÷';
    const [n, e] = div ? [a * d, b * c] : [a * c, b * d];
    return {
      topicId: 'm6-frac-mul', question: q, result: show(n, e),
      steps: [...(div ? [s(`İkinci kesri ters çevir ve çarp: {${a}/${b}} × {${d}/${c}} | Flip the second fraction and multiply: {${a}/${b}} × {${d}/${c}}`)] : []), s(`Payları çarp: ${n} | Multiply the numerators: ${n}`), s(`Paydaları çarp: ${e} | Multiply the denominators: ${e}`), s(`Sonuç: {${n}/${e}} = ${show(n, e)} | Result: {${n}/${e}} = ${show(n, e)}`)],
      visual: !div && a <= b && c <= d && b <= 9 && d <= 9 ? { kind: 'fracMul', a: { n: a, d: b }, b: { n: c, d } } : undefined,
    };
  }

  m = t.match(/(\d+(?:\.\d+)?)\D{0,14}%\s*(\d+(?:\.\d+)?)/) ?? t.match(/(\d+(?:\.\d+)?)\D{0,14}y[üu]zde\s*(\d+(?:\.\d+)?)/);
  let en = false;
  if (!m) {
    m = t.match(/(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(?:of)?\s*(\d+(?:\.\d+)?)/);
    en = !!m;
  }
  if (m) {
    const [n, p] = en ? [Number(m[2]), Number(m[1])] : [Number(m[1]), Number(m[2])];
    const v = (n * p) / 100;
    return { topicId: 'm6-percent', question: s(`${num(n)} sayısının %${num(p)} kadarı | ${num(p).replace(',', '.')}% of ${num(n).replace(',', '.')}`), result: num(v), steps: [s(`${num(n)} ÷ 100 = ${num(n / 100)}`), s(`${num(n / 100)} × ${num(p)} = ${num(v)}`), s(`Sonuç: ${num(v)} | Result: ${num(v).replace(',', '.')}`)], visual: p <= 100 && Number.isInteger(p) ? { kind: 'grid100', p } : undefined };
  }

  m = t.match(/(?:^|[^\w])(\d{0,3})\s*x\s*([+-])\s*(\d{1,4})\s*=\s*(-?\d{1,5})/) ?? t.match(/(?:^|[^\w])(\d{1,3})\s*x\s*()()=\s*(-?\d{1,5})/);
  if (m) {
    const k = Number(m[1] || 1);
    const c = m[3] ? Number(m[3]) * (m[2] === '-' ? -1 : 1) : 0;
    const r = Number(m[4]);
    if (!k) return null;
    const left = `${k > 1 ? k : ''}x${c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : ''}`;
    const res = show(r - c, k);
    return { topicId: 'm6-algebra', question: s(`${left} = ${num(r)}`), result: `x = ${res}`, steps: [...(c ? [s(`İki yan${c > 0 ? 'dan' : 'a'} ${Math.abs(c)} ${c > 0 ? 'çıkar' : 'ekle'}: ${k > 1 ? k : ''}x = ${num(r - c)} | ${c > 0 ? 'Take' : 'Add'} ${Math.abs(c)} ${c > 0 ? 'from' : 'to'} both sides: ${k > 1 ? k : ''}x = ${num(r - c)}`)] : []), ...(k > 1 ? [s(`İki yanı ${k} ile böl: x = ${res} | Divide both sides by ${k}: x = ${res}`)] : []), s(`Sonuç: x = ${res}. Yerine yazıp kontrol et! | Result: x = ${res}. Put it back and check!`)], visual: { kind: 'balance', left, right: num(r) } };
  }

  if (/sadele|simplif/.test(t) && (m = t.match(/(\d{1,4})\s*\/\s*(\d{1,4})/)) && Number(m[2])) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    const g = gcd(a, b);
    return { topicId: 'm6-frac-basic', question: s(`{${a}/${b}}`), result: show(a, b), steps: [s(`${a} ve ${b} için en büyük ortak bölen ${g}. | The greatest common divisor of ${a} and ${b} is ${g}.`), s(`${a} ÷ ${g} = ${a / g},  ${b} ÷ ${g} = ${b / g}`), s(`Sonuç: ${show(a, b)} | Result: ${show(a, b)}`)], visual: b <= 24 && a <= b ? { kind: 'fracBars', items: [{ n: a, d: b }, simplify(a, b)] } : undefined };
  }

  m = t.match(/(\d+(?:\.\d+)?)\s*([+\-*÷:])\s*(\d+(?:\.\d+)?)(?!\s*[/\d.])/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[3])];
    const op = m[2] === '*' ? '×' : m[2] === '-' ? '−' : m[2] === '+' ? '+' : '÷';
    if (op === '÷' && !b) return null;
    const r = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
    const back = op === '+' ? `${num(r)} − ${num(b)} = ${num(a)}` : op === '−' ? `${num(r)} + ${num(b)} = ${num(a)}` : op === '×' ? `${num(r)} ÷ ${num(b)} = ${num(a)}` : `${num(r)} × ${num(b)} = ${num(a)}`;
    const exact = op !== '÷' || Number.isInteger(r * 1000);
    return { topicId: 'm6-decimal', question: s(`${num(a)} ${op} ${num(b)}`), result: num(r), steps: [s(`${num(a)} ${op} ${num(b)} ${exact ? '=' : '≈'} ${num(r)}`), ...(exact && (op !== '×' || b) ? [s(`Ters işlemle kontrol: ${back} | Check with the inverse: ${back.replace(/,/g, '.')}`)] : [])] };
  }
  return null;
}
