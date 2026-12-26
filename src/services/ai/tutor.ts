import { getSubject, getTeacher, getTopic, topics, type L, type TeacherId, type Topic } from '@/content';
import { question, s } from '@/content/build';

import { canGenerate, generateQuestion, type GenQuestion } from './generator';
import { solve } from './solver';
import type { Block, Reply, TutorContext } from './types';

/** Lower-cases and folds Turkish letters so "PAYDALARI", "paydaları" and "paydalari" all match. */
export const fold = (x: string) => x.replace(/[İIı]/g, 'i').toLowerCase().replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[âá]/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/[’‘]/g, "'").trim();

const has = (t: string, ...words: string[]) => words.some((w) => t.includes(w));

const index = topics.map((t) => ({ t, keys: t.keywords.map(fold) }));
/** Best matching topic: the longest keyword wins, the teacher's own subjects break ties. */
export function findTopic(text: string, teacherId?: string): Topic | undefined {
  const x = ` ${fold(text)} `;
  let best: { t: Topic; score: number } | undefined;
  for (const { t, keys } of index) {
    let score = 0;
    for (const k of keys) {
      const at = x.indexOf(k);
      if (at < 0 || /[a-z0-9]/.test(x[at - 1])) continue; // must start at a word boundary
      if (k.length <= 4 && /[a-z0-9]/.test(x[at + k.length]) && !/^(in|i|a|e|da|de|la|le|lar|ler|s)/.test(x.slice(at + k.length))) continue;
      score = Math.max(score, k.length);
    }
    if (score && getSubject(t.subjectId).teacherId === teacherId) score += 2;
    if (score && t.grade === 6) score += 0.5;
    if (score && (!best || score > best.score)) best = { t, score };
  }
  return best?.t;
}

const WHY: Record<string, L> = {
  'm6-frac-mul': s('Bölmek “içinde kaç tane var?” demektir. 1 bütünde 2 tane yarım vardır; yani {1/2} ile bölmek 2 ile çarpmakla aynıdır. İkinci kesri bu yüzden ters çeviririz. | Dividing asks “how many fit inside?” There are 2 halves in 1 whole, so dividing by {1/2} is the same as multiplying by 2. That is why we flip the second fraction.'),
  'm6-percent': s('Çünkü farklı büyüklükleri karşılaştırmak için ortak bir ölçü gerekir. Her şeyi 100 üzerinden söyleyince 20 soruluk sınavla 25 soruluk sınavı kolayca kıyaslarız. | Because we need a common scale to compare different sizes. When everything is out of 100, a 20 question test and a 25 question test are easy to compare.'),
  'm6-area': s('Üçgenin aynısından bir tane daha koyarsan paralelkenar olur. Demek ki üçgen, onun tam yarısıdır; bu yüzden 2’ye böleriz. | Put a second copy next to the triangle and you get a parallelogram. The triangle is exactly half of it, so we divide by 2.'),
  's6-eclipse': s('Çünkü Ay’ın yörüngesi biraz eğiktir. Üç gök cismi çoğu ay tam aynı doğrultuya gelmez; geldiklerinde tutulma olur. | Because the Moon’s orbit is slightly tilted. Most months the three bodies are not exactly in line; when they are, we see an eclipse.'),
  's6-density': s('Çünkü yüzmeyi ağırlık değil, yoğunluk belirler. Dev bir gemi içindeki hava sayesinde sudan daha az yoğundur ve yüzer. | Because density, not weight, decides floating. A huge ship is full of air, so it is less dense than water and floats.'),
  't6-words': s('Çünkü sıfat tek başına yaşayamaz; anlatacağı bir isme ihtiyaç duyar. “Mavi” yalnızken bir renk adıdır, “mavi defter”de ise defteri anlatan sıfattır. | Because an adjective cannot live alone; it needs a noun to describe. “Mavi” (blue) alone is the name of a colour, but in “mavi defter” (blue notebook) it is an adjective.'),
  'e6-routines': s('İngilizcede he, she ve it öznelerinde fiil küçük bir işaret taşır: -s. Böylece kimin yaptığını fiilden de anlarız: “She plays.” | In English the verb carries a small sign, -s, with he, she and it. So the verb itself shows who does it: “She plays.”'),
};

/** The best known question of the topic, answered with pizzas and closed with a small check. */
function pizzaWhy(): Reply {
  const v = s('Çok güzel soru! Gel, pizzayla bakalım. Elimizde yarım pizza ve bir pizzanın üçte biri var. Dilimlerin büyüklüğü farklı; “2 dilim” dersek kimse ne kadar olduğunu anlamaz. İki pizzayı da 6 eş dilime göre keselim: yarım 3 dilim, üçte bir 2 dilim eder. Artık bütün dilimler aynı; toplam 5 dilim, yani {5/6} pizza! | Great question! Let us look at it with pizza. We have half a pizza and a third of another one. The slices have different sizes; if we say “2 slices”, nobody knows how much that is. Let us cut both pizzas into sixths: the half is 3 slices and the third is 2 slices. Now all slices are the same; together 5 slices, so {5/6} of a pizza!');
  const q = question('m6-frac-add', 90, ['{1/2} ile {1/4} pizzayı toplamak için dilimleri kaçta bir yaparız? | We add {1/2} and {1/4} of a pizza. Which slices do we cut?', ['Dörtte bir | Quarters', 'Üçte bir | Thirds', 'Altıda bir | Sixths', 'Yarım | Halves'], 'Yarım pizza 2 tane dörtte bir dilim eder. Dilimler eşit olur: 2 + 1 = 3, yani {3/4}. | Half a pizza is 2 quarter slices. The slices are equal then: 2 + 1 = 3, so {3/4}.']);
  return { intent: 'why', topicId: 'm6-frac-add', blocks: [{ t: 'text', v }, { t: 'visual', spec: { kind: 'pizzas', a: { n: 1, d: 2 }, b: { n: 1, d: 3 } } }, { t: 'quiz', q: { ...q, steps: [q.explain] } }], say: join(v, s('Şimdi bir de sen dene. | Now you try.'), q.text), suggestions: [chips.simpler, chips.similar, chips.example] };
}

const chips = {
  simpler: s('Daha basit anlatır mısın? | Can you explain it more simply?'),
  similar: s('Bana benzer bir soru sor. | Ask me a similar question.'),
  repeat: s('Bu konuyu tekrar anlat. | Explain this topic again.'),
  steps: s('Bu soruyu adım adım çözer misin? | Can you solve this step by step?'),
  example: s('Bir örnek verir misin? | Can you give me an example?'),
  why: s('Neden böyle yapıyoruz? | Why do we do it this way?'),
};

const join = (...xs: L[]): L => ({ tr: xs.map((x) => x.tr).join(' '), en: xs.map((x) => x.en).join(' ') });

function starter(teacherId: TeacherId): L[] {
  if (teacherId === 'mizan') return [s('Kesirler nedir? | What are fractions?'), s('Paydaları neden eşitliyoruz? | Why do we need a common denominator?'), s('3/4 + 1/6 kaç eder? | What is 3/4 + 1/6?'), s('240 sayısının %15 kadarı kaçtır? | What is 15% of 240?')];
  if (teacherId === 'damla') return [s('Güneş tutulması nasıl olur? | How does a solar eclipse happen?'), s('Bileşke kuvvet nedir? | What is net force?'), s('Buz neden suda yüzer, yoğunluk nedir? | Why does ice float, what is density?')];
  if (teacherId === 'divit') return [s('Sıfat nedir? | What is an adjective?'), s('Mecaz anlam nedir? | What is figurative meaning?'), s('Ana fikir nasıl bulunur? | How do I find the main idea?'), s('İlk Türk devletleri hangileri? | Which were the early Turkic states?')];
  return [s('Geniş zaman (simple present) nasıl kurulur? | How do I use the simple present?'), s('Simple past ne zaman kullanılır? | When do I use the simple past?'), s('Bana benzer bir soru sor. | Ask me a similar question.')];
}
export const starterQuestions = starter;

export function welcome(teacherId: TeacherId, topicId?: string): Reply {
  const p = getTeacher(teacherId);
  const t = topicId ? getTopic(topicId) : undefined;
  const say = t
    ? s(`Merhaba, ben ${p.name}! Bugün “${t.title.tr}” konusuna bakıyoruz. İstersen anlatayım, istersen soru sor. | Hi, I am ${p.name}! Today we look at “${t.title.en}”. I can explain it, or you can ask me anything.`)
    : s(`Merhaba, ben ${p.name}! Aklına takılan soruyu yaz ya da söyle; birlikte adım adım çözelim. | Hi, I am ${p.name}! Type or say what puzzles you and we will solve it step by step.`);
  return { intent: 'welcome', topicId: t?.id, blocks: [{ t: 'text', v: say }], say, suggestions: t ? [s(`${t.title.tr} konusunu anlat | Explain ${t.title.en}`), chips.example, chips.similar, chips.simpler] : starter(teacherId) };
}

function explain(t: Topic, intro?: L): Reply {
  return { intent: 'explain', topicId: t.id, blocks: [{ t: 'text', v: intro ? join(intro, t.summary) : t.summary }, { t: 'visual', spec: t.scenes[0].visual }, { t: 'points', items: t.keyPoints }], say: intro ? join(intro, t.summary) : t.summary, suggestions: [chips.simpler, chips.why, chips.example, chips.similar] };
}
/** Ends a line with a full stop so the voice pauses there. */
const stop = (x: L): L => ({ tr: x.tr.replace(/[.!?]?$/, (m) => m || '.'), en: x.en.replace(/[.!?]?$/, (m) => m || '.') });
const stepsReply = (title: L, steps: L[], topicId: string | undefined, visual?: Block & { t: 'visual' }): Reply => ({
  intent: 'steps', topicId,
  blocks: [{ t: 'text', v: s('Hadi birlikte, adım adım çözelim. | Let us solve it together, step by step.') }, { t: 'steps', title, items: steps }, ...(visual ? [visual] : [])],
  say: join(s('Hadi birlikte çözelim. | Let us solve it together.'), stop(title), ...steps.map(stop)),
  suggestions: [chips.similar, chips.simpler, chips.repeat],
});

/** Rule-based stand-in for a language model. Pure and synchronous, so it is easy to test. */
export function think(text: string, ctx: TutorContext): Reply {
  const x = fold(text);
  const teacher = getTeacher(ctx.teacherId as TeacherId);
  const current = ctx.topicId ? getTopic(ctx.topicId) : undefined;
  const fallbackTopic = current ?? topics.find((t) => getSubject(t.subjectId).teacherId === teacher.id)!;

  if (has(x, 'sen kimsin', 'adin ne', 'who are you', 'your name', 'gercek misin', 'are you real', 'yapay zeka misin', 'are you an ai', 'robot musun'))
    return { intent: 'identity', topicId: ctx.topicId, blocks: [{ t: 'text', v: join(s(`Ben ${teacher.name}. | I am ${teacher.name}.`), teacher.bio, s('Bu demoda cevaplarım hazır eğitim içeriklerinden gelir; canlı bir yapay zekâ modeline bağlı değilim. | In this demo my answers come from prepared lessons; I am not connected to a live AI model.')) }], say: join(s(`Ben ${teacher.name}. | I am ${teacher.name}.`), teacher.bio), suggestions: starter(teacher.id) };

  const solved = solve(text);
  if (solved) return { ...stepsReply(solved.question, solved.steps, solved.topicId, solved.visual && { t: 'visual', spec: solved.visual }), intent: 'solve' };

  const found = findTopic(text, teacher.id);

  if (has(x, 'daha basit', 'basitce', 'basit anlat', 'kolay anlat', 'anlamadim', 'anlayamadim', 'simpler', 'more simply', 'easier', "don't understand", 'do not understand', 'dont get it')) {
    const t = found ?? fallbackTopic;
    const again = [chips.simpler, chips.similar, chips.why];
    // First everyday life, then the worked example, then a new example with other numbers every time.
    if (ctx.simplerCount > 0) {
      const fresh = ctx.simplerCount > 1 && canGenerate(t.id) ? generateQuestion(t.id, ctx.seed, 'easy') : null;
      const lead = fresh ? s('Sorun değil, bir de başka sayılarla deneyelim. | No problem, let us try it with other numbers.') : s('Tamam, bu kez bir örneği birlikte çözelim. | All right, this time let us solve one example together.');
      const [title, steps, spec] = fresh ? [fresh.text, fresh.steps, fresh.visual] : [t.example.question, t.example.steps, t.example.visual];
      const r = stepsReply(title, steps, t.id, spec && { t: 'visual', spec });
      return { ...r, intent: 'simpler', blocks: [{ t: 'text', v: lead }, ...r.blocks.slice(1)], say: join(lead, title, ...steps.map(stop)), suggestions: again };
    }
    const v = t.scenes[Math.min(1, t.scenes.length - 1)];
    const body = join(s('Tabii! Günlük hayattan bakalım. | Of course! Let us use everyday life.'), t.simple);
    return { intent: 'simpler', topicId: t.id, blocks: [{ t: 'text', v: body }, { t: 'visual', spec: v.visual }], say: body, suggestions: again };
  }
  if (has(x, 'benzer', 'baska soru', 'soru sor', 'yeni soru', 'similar', 'another question', 'ask me', 'quiz me', 'test et', 'pratik yap')) {
    const t = found ?? fallbackTopic;
    const q = generateQuestion(t.id, ctx.seed);
    const lead = s('İşte sana bir soru. Acele etme, önce düşün! | Here is a question for you. Take your time and think first!');
    return { intent: 'similar', topicId: t.id, blocks: [{ t: 'text', v: lead }, { t: 'quiz', q }], say: join(lead, q.text), suggestions: [chips.steps, chips.simpler, chips.similar] };
  }
  if (has(x, 'adim adim', 'coz', 'step by step', 'solve', 'bu soru', 'this question', 'how do i do')) {
    if (ctx.lastQuestion && !found) return stepsReply(ctx.lastQuestion.text, ctx.lastQuestion.steps, ctx.lastQuestion.topicId, ctx.lastQuestion.visual && { t: 'visual', spec: ctx.lastQuestion.visual });
    const t = found ?? fallbackTopic;
    return stepsReply(t.example.question, t.example.steps, t.id, t.example.visual && { t: 'visual', spec: t.example.visual });
  }
  if (has(x, 'tekrar', 'bastan anlat', 'bir daha', 'again', 'repeat', 'once more')) {
    const t = found ?? fallbackTopic;
    const lead = s('Elbette, sahne sahne tekrar edelim. | Sure, let us go through it again scene by scene.');
    return { intent: 'repeat', topicId: t.id, blocks: [{ t: 'text', v: lead }, ...t.scenes.slice(0, 3).flatMap((c): Block[] => [{ t: 'text', v: c.say }, { t: 'visual', spec: c.visual }])], say: join(lead, ...t.scenes.slice(0, 3).map((c) => c.say)), suggestions: [chips.similar, chips.example, chips.simpler] };
  }
  if (has(x, 'neden', 'nicin', 'niye', 'why')) {
    const t = found ?? fallbackTopic;
    if (t.id === 'm6-frac-add') return pizzaWhy();
    const v = WHY[t.id] ?? join(t.simple, t.keyPoints[0]);
    return { intent: 'why', topicId: t.id, blocks: [{ t: 'text', v }, { t: 'visual', spec: t.scenes[0].visual }], say: v, suggestions: [chips.example, chips.similar, chips.simpler] };
  }
  if (has(x, 'ornek', 'example') && !(found && has(x, 'nedir', 'ne demek', 'what is', 'what are'))) {
    const t = found ?? fallbackTopic;
    return { ...stepsReply(t.example.question, t.example.steps, t.id, t.example.visual && { t: 'visual', spec: t.example.visual }), intent: 'example' };
  }
  if (!found && has(x, 'formul', 'kural', 'ozet', 'formula', 'rule', 'summary')) {
    const lead = s('Bu konunun cebinde taşıman gereken kuralları: | The rules to keep in your pocket:');
    return { intent: 'rules', topicId: fallbackTopic.id, blocks: [{ t: 'text', v: lead }, { t: 'points', items: fallbackTopic.keyPoints }], say: join(lead, ...fallbackTopic.keyPoints.map(stop)), suggestions: [chips.example, chips.similar] };
  }
  if (found) {
    const owner = getTeacher(getSubject(found.subjectId).teacherId);
    const own = owner.id === teacher.id;
    return { ...explain(found, own ? undefined : s(`Bu konunun uzmanı ${owner.name}; yine de kısaca anlatayım. | ${owner.name} is the expert here, but let me explain briefly.`)), intent: 'define' };
  }
  if (has(x, 'merhaba', 'selam', 'gunaydin', 'hello') || /^(hi|hey)\b/.test(x)) return { ...welcome(teacher.id, ctx.topicId), intent: 'greet' };
  if (has(x, 'tesekkur', 'sag ol', 'thank'))
    return { intent: 'thanks', topicId: ctx.topicId, blocks: [{ t: 'text', v: s('Rica ederim! Merak etmeye devam et; en iyi sorular senden geliyor. | You are welcome! Stay curious; the best questions come from you.') }], say: s('Rica ederim! Merak etmeye devam et. | You are welcome! Stay curious.'), suggestions: [chips.similar, chips.repeat] };
  if (has(x, 'anlat', 'explain', 'nedir', 'what is', 'devam') && current) return explain(current);

  const v = s(`Bu soru demo içeriğimin dışında kaldı. ${teacher.name} olarak şu konularda yardımcı olabilirim: | This question is outside my demo content. As ${teacher.name}, I can help with these topics:`);
  const mine = topics.filter((t) => getSubject(t.subjectId).teacherId === teacher.id && t.grade === 6).slice(0, 5);
  return { intent: 'unknown', topicId: ctx.topicId, blocks: [{ t: 'text', v }, { t: 'points', items: mine.map((t) => t.title) }], say: v, suggestions: starter(teacher.id) };
}

export function judge(q: GenQuestion, pick: number): Reply {
  const ok = pick === q.answer;
  const v = ok ? s('Harika, doğru cevap! Mantığını da kurdun. | Excellent, that is correct! You have got the idea.') : s(`Yaklaştın! Doğru cevap: ${q.options[q.answer].tr}. Gel, adımlara birlikte bakalım. | Close! The answer is ${q.options[q.answer].en}. Let us look at the steps together.`);
  return { intent: ok ? 'right' : 'wrong', topicId: q.topicId, blocks: ok ? [{ t: 'text', v }] : [{ t: 'text', v }, { t: 'steps', items: q.steps }, ...(q.visual ? [{ t: 'visual' as const, spec: q.visual }] : [])], say: ok ? v : join(v, ...q.steps.map(stop)), suggestions: ok ? [chips.similar, chips.repeat] : [chips.simpler, chips.similar] };
}
