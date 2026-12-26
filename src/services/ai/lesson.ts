import { s } from '@/content/build';
import type { L, Topic } from '@/content/types';
import type { VisualSpec } from '@/visuals/types';

import { canGenerate, generateQuestion, type GenQuestion } from './generator';

/** One thought of the lesson: what is said, what the board shows and, at the end, a question for the student. */
export type Beat = {
  title: L;
  say: L;
  visual?: VisualSpec;
  /** Share of the drawing that belongs to this part, so one picture can grow over several parts. */
  from?: number;
  to?: number;
  ask?: GenQuestion;
};

const half = { n: 1, d: 2 };
const third = { n: 1, d: 3 };

/** The model lesson of the demo: adding fractions, told with two leftover pizzas. */
function fractions(topic: Topic, name: string, seed: number): Beat[] {
  const pizzas: VisualSpec = { kind: 'pizzas', a: half, b: third };
  const first = topic.questions[1];
  return [
    {
      title: topic.title, visual: { kind: 'title', text: topic.title, sub: s('Birebir ders | One-to-one lesson') },
      say: s(`Merhaba ${name}, hoş geldin! Bugün kesirleri toplamayı öğreneceğiz. Hem de pizzayla! Takıldığın yerde beni durdur ve sor. | Hello ${name}, welcome! Today we learn to add fractions. And we do it with pizza! Stop me and ask whenever something is unclear.`),
    },
    {
      title: s('İki pizza kaldı | Two leftover pizzas'), visual: pizzas, from: 0, to: 0.38,
      say: s('Dün akşamdan yarım pizza kaldı. Başka bir pizzanın da üçte biri duruyor. Peki, toplam ne kadar pizzamız var? | Half a pizza is left from last night. A third of another pizza is left too. So how much pizza do we have in total?'),
    },
    {
      title: s('Dilimler aynı mı? | Are the slices the same?'), visual: { kind: 'fracBars', items: [half, third] },
      say: s('Yarım ile üçte biri yan yana koyalım. Bak, parçalar aynı büyüklükte değil. Bu yüzden “iki parça” deyip geçemeyiz. | Let us put a half and a third side by side. Look, the parts are not the same size. So we cannot just say “two parts”.'),
    },
    {
      title: s('Paydaları eşitle | Find a common denominator'), visual: { kind: 'equalize', a: half, b: third },
      say: s('Şimdi iki şeridi de altı eş parçaya bölelim. Yarım, altıda üç oldu. Üçte bir ise altıda iki. Artık bütün parçalar aynı! | Now we split both bars into six equal parts. The half becomes three sixths. The third becomes two sixths. Now all the parts are the same!'),
    },
    {
      title: s('Payları topla | Add the numerators'), visual: { kind: 'equalize', a: half, b: third, op: '+' },
      say: s('Parçalar aynı olunca saymak kolay. Üç parça, iki parça daha, beş parça eder. Payda altı olarak kalır, sonuç altıda beş! | Counting is easy once the parts are the same. Three parts and two more parts make five parts. The denominator stays six, so the answer is five sixths!'),
    },
    {
      title: s('Sıra sende | Your turn'),
      ask: { ...first, steps: [s('Ortak payda 4. | The common denominator is 4.'), s('{1/2} = {2/4}'), s('{2/4} + {1/4} = {3/4}')], visual: { kind: 'equalize', a: half, b: { n: 1, d: 4 }, op: '+' } },
      say: s(`Şimdi sıra sende ${name}. Yarım pizzaya çeyrek pizza eklersek ne kadar olur? | Now it is your turn, ${name}. If we add a quarter of a pizza to a half, how much is that?`),
    },
    {
      title: s('Çıkarma da aynı | Subtraction works the same way'), visual: { kind: 'equalize', a: { n: 3, d: 4 }, b: half, op: '-' },
      say: s('Çıkarırken de kural aynıdır. Dörtte üç pizzadan yarımını yiyelim. Yarım, dörtte ikidir. Dörtte üçten dörtte iki çıkınca dörtte bir kalır. | The rule is the same for subtraction. We have three quarters of a pizza and eat a half. A half is two quarters. Three quarters minus two quarters leaves one quarter.'),
    },
    {
      title: s('Bir tane daha | One more'), ask: questionFor(topic, seed),
      say: s('Harika gidiyoruz. Bunu da tek başına dene. | We are doing great. Try this one on your own.'),
    },
    {
      title: s('Özet | Summary'), visual: pizzas,
      say: s(`Hadi toparlayalım. Önce dilimleri eşitledik, sonra saydık. İşte cevap: altıda beş pizza! Bugün çok iyi çalıştın ${name}. Sırada mini test var. | Let us sum up. First we made the slices equal, then we counted. Here is the answer: five sixths of a pizza! You worked really well today, ${name}. The quiz comes next.`),
    },
  ];
}
const special: Record<string, typeof fractions> = { 'm6-frac-add': fractions };

/** A lesson picks its questions from this many variants, so that the feedback on all of them is recorded. */
export const LESSON_SEEDS = 4;

export function questionFor(topic: Topic, seed: number): GenQuestion {
  if (canGenerate(topic.id)) return generateQuestion(topic.id, seed, 'easy');
  const q = topic.questions[seed % topic.questions.length];
  return { ...q, steps: [q.explain] };
}

/** Turns the prepared content of any topic into a lesson that greets, explains, checks and sums up. */
export function buildLesson(topic: Topic, name: string, seed: number): Beat[] {
  if (special[topic.id]) return special[topic.id](topic, name, seed);
  const middle = Math.ceil(topic.scenes.length / 2);
  const q = questionFor(topic, seed);
  const scenes: Beat[] = topic.scenes.map((x) => ({ title: x.title, say: x.say, visual: x.visual }));
  const [a, b] = topic.keyPoints;
  return [
    {
      title: topic.title,
      visual: { kind: 'title', text: topic.title, sub: s('Birebir ders | One-to-one lesson') },
      say: s(`Merhaba ${name}, hoş geldin! Bugün birlikte ${topic.title.tr} konusuna bakacağız. Takıldığın yerde beni durdur ve sor. | Hello ${name}, welcome! Today we look at ${topic.title.en} together. Stop me and ask whenever something is unclear.`),
    },
    ...scenes.slice(0, middle),
    {
      title: s('Sıra sende | Your turn'), ask: q,
      say: s(`Şimdi sıra sende ${name}. Soru tahtada, acele etmeden düşün. | Now it is your turn, ${name}. The question is on the board, take your time.`),
    },
    ...scenes.slice(middle),
    {
      title: s('Özet | Summary'),
      visual: { kind: 'cards', items: topic.keyPoints.slice(0, 3).map((p, i) => ({ title: s(String(i + 1)), text: p })) },
      say: s(`Kısaca toparlayalım. ${a.tr}. ${b.tr}. Bugün çok iyi çalıştın ${name}! | Let us sum up. ${a.en}. ${b.en}. You worked really well today, ${name}!`),
    },
  ];
}
