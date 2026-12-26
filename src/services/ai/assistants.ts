import { getSubject, getTopic, subjects, topics, type L } from '@/content';
import { s } from '@/content/build';
import { assignmentState, overallSuccess, subjectSuccess, weakTopics, weeklyTrend } from '@/domain/analytics';
import type { Assignment, Attempt, LessonPlan, User } from '@/domain/types';

import { fold } from './tutor';

export type ParentSnapshot = { child: User; attempts: Attempt[]; assignments: Assignment[]; now: number };
export type AssistantReply = { text: L; items?: L[]; suggestions: L[] };

export const parentChips = {
  week: s('Bu hafta nasıl gidiyor? | How is this week going?'),
  weak: s('Hangi konularda eksiği var? | Which topics need work?'),
  help: s('Evde nasıl destek olabilirim? | How can I help at home?'),
  homework: s('Ödevlerini yapıyor mu? | Is homework getting done?'),
  strong: s('En güçlü olduğu ders hangisi? | What is the strongest subject?'),
};
const list = (xs: L[]): L => ({ tr: xs.map((x) => x.tr).join(', '), en: xs.map((x) => x.en).join(', ') });

/** Answers from the child's live demo data, never from invented numbers. */
export function parentAssistant(text: string, snap: ParentSnapshot): AssistantReply {
  const x = fold(text);
  const any = (...w: string[]) => w.some((k) => x.includes(k));
  const { child, attempts, assignments, now } = snap;
  const name = child.name.split(' ')[0];
  const weak = weakTopics(attempts, child.id, topics, 3);
  const bySubject = subjects.map((sub) => ({ sub, v: subjectSuccess(attempts, child.id, sub.id) ?? 0 })).sort((a, b) => b.v - a.v);
  const mine = assignments.filter((a) => a.classId === child.classId).map((a) => ({ a, st: assignmentState(a, attempts, child.id, now).state }));
  const rest = (...skip: L[]) => Object.values(parentChips).filter((c) => !skip.includes(c)).slice(0, 3);

  if (any('odev', 'homework', 'assignment', 'teslim')) {
    const open = mine.filter((m) => m.st !== 'done');
    const done = mine.length - open.length;
    return {
      text: open.length ? s(`${name}, verilen ${mine.length} çalışmanın ${done} tanesini tamamladı. Bekleyenler: | ${name} has completed ${done} of ${mine.length} assigned tasks. Still open:`) : s(`${name} verilen bütün çalışmaları tamamladı. Tebrik etmeyi unutmayın! | ${name} has completed every assigned task. A word of praise will go a long way!`),
      items: open.map((m) => m.a.title), suggestions: rest(parentChips.homework),
    };
  }
  if (any('eksik', 'zorlan', 'zayif', 'hangi konu', 'weak', 'struggl', 'need work', 'which topics', 'missing')) {
    return weak.length
      ? { text: s(`${name} şu konularda %70 hedefinin altında. Kısa tekrarlar yeterli olacaktır: | ${name} is below the 70% goal in these topics. Short reviews should be enough:`), items: weak.map((w) => ({ tr: `${w.topic.title.tr}: %${w.mastery}`, en: `${w.topic.title.en}: ${w.mastery}%` })), suggestions: [parentChips.help, parentChips.week, parentChips.homework] }
      : { text: s(`Şu anda ${name} için %70’in altında konu yok. | No topic is below 70% for ${name} right now.`), suggestions: rest(parentChips.weak) };
  }
  if (any('evde', 'destek', 'yardim', 'nasil yardim', 'ne yap', 'help', 'support', 'at home', 'advice', 'oneri')) {
    const t = weak[0]?.topic;
    return {
      text: t ? s(`Bu hafta için önerim “${t.title.tr}”. Günde 10 dakika yeterli: | My suggestion for this week is “${t.title.en}”. Ten minutes a day is enough:`) : s('Bu hafta için üç küçük öneri: | Three small suggestions for this week:'),
      items: [t ? { tr: `Günlük hayattan başlayın: ${t.simple.tr}`, en: `Start from everyday life: ${t.simple.en}` } : s('Bugün öğrendiği bir şeyi size anlatmasını isteyin. | Ask them to teach you something from today.'), s('Cevabı söylemek yerine “Sence neden?” diye sorun. | Ask “Why do you think so?” instead of giving the answer.'), s('Sonuçtan çok çabayı övün. | Praise the effort more than the result.')],
      suggestions: [parentChips.weak, parentChips.homework, parentChips.week],
    };
  }
  if (any('guclu', 'en iyi', 'basarili', 'strong', 'best')) {
    return { text: s(`En güçlü dersi ${bySubject[0].sub.title.tr}: %${bySubject[0].v}. Ardından ${bySubject[1].sub.title.tr} geliyor: %${bySubject[1].v}. | The strongest subject is ${bySubject[0].sub.title.en} at ${bySubject[0].v}%, followed by ${bySubject[1].sub.title.en} at ${bySubject[1].v}%.`), suggestions: rest(parentChips.strong) };
  }
  const hit = subjects.find((sub) => x.includes(fold(sub.title.tr)) || x.includes(fold(sub.title.en)));
  if (hit) {
    const v = subjectSuccess(attempts, child.id, hit.id);
    const w = weakTopics(attempts, child.id, topics.filter((t) => t.subjectId === hit.id), 2);
    return { text: s(`${hit.title.tr} dersindeki güncel başarısı %${v}. ${w.length ? `Tekrar önerilen konu: ${list(w.map((k) => k.topic.title)).tr}.` : 'Bu derste geride kaldığı konu yok.'} | Current success in ${hit.title.en} is ${v}%. ${w.length ? `Suggested review: ${list(w.map((k) => k.topic.title)).en}.` : 'No topic is falling behind in this subject.'}`), suggestions: rest(parentChips.weak) };
  }
  if (any('hafta', 'nasil', 'durum', 'gelisim', 'ozet', 'week', 'how is', 'progress', 'doing', 'summary')) {
    const tr = weeklyTrend(attempts, [child.id], now, 2);
    const diff = tr.length > 1 ? tr[1].value - tr[0].value : 0;
    const all = overallSuccess(attempts, child.id, subjects.map((k) => k.id));
    return {
      text: s(`${name} şu anda genel olarak %${all} başarıda. ${diff > 0 ? `Geçen haftaya göre ${diff} puan yükseldi.` : diff < 0 ? `Geçen haftaya göre ${-diff} puan düştü; küçük bir tekrar iyi gelir.` : 'Geçen haftayla aynı düzeyde.'} | ${name} is at ${all}% overall. ${diff > 0 ? `That is up ${diff} points on last week.` : diff < 0 ? `That is down ${-diff} points on last week; a short review will help.` : 'That is level with last week.'}`),
      items: [s(`En güçlü: ${bySubject[0].sub.title.tr} (%${bySubject[0].v}) | Strongest: ${bySubject[0].sub.title.en} (${bySubject[0].v}%)`), s(`Gelişime açık: ${bySubject[5].sub.title.tr} (%${bySubject[5].v}) | Room to grow: ${bySubject[5].sub.title.en} (${bySubject[5].v}%)`)],
      suggestions: rest(parentChips.week),
    };
  }
  return { text: s(`Bunu demo verilerimden cevaplayamıyorum. ${name} hakkında şunları sorabilirsiniz: | I cannot answer that from the demo data. You can ask me these about ${name}:`), suggestions: Object.values(parentChips) };
}

/** Builds an editable lesson plan from the topic's own content. */
export function lessonPlan(topicId: string, minutes: number, focus: 'balanced' | 'practice' | 'discovery', id: string, at: number): LessonPlan {
  const t = getTopic(topicId)!;
  const share = focus === 'practice' ? [0.12, 0.22, 0.46, 0.2] : focus === 'discovery' ? [0.2, 0.38, 0.27, 0.15] : [0.15, 0.3, 0.35, 0.2];
  const m = share.map((k) => Math.round((minutes * k) / 5) * 5 || 5);
  m[2] += minutes - m.reduce((a, b) => a + b, 0);
  return {
    id, topicId, minutes, at,
    title: t.title,
    sections: [
      { title: s('Kazanım | Learning goal'), items: [t.goal] },
      { title: s('Giriş ve merak | Warm-up'), minutes: m[0], items: [t.simple, s('Öğrencilerden kendi örneklerini isteyin. | Ask students for their own examples.')] },
      { title: focus === 'discovery' ? s('Keşfetme | Discovery') : s('Konu anlatımı | Teaching'), minutes: m[1], items: [s(`${t.title.tr} videosunu izletin, kritik yerde durdurup “Sırada ne var?” diye sorun. | Play the ${t.title.en} video, pause at the key moment and ask “What comes next?”`), ...t.keyPoints.slice(0, 3)] },
      { title: focus === 'practice' ? s('Yoğun uygulama | Intensive practice') : s('Uygulama | Practice'), minutes: m[2], items: [t.example.question, ...t.example.steps, s('İkili gruplar benzer bir soru yazıp değiş tokuş etsin. | Pairs write a similar question and swap.')] },
      { title: s('Değerlendirme | Assessment'), minutes: m[3], items: [t.questions[0].text, t.questions[1].text, s('Çıkış kartı: Bugün öğrendiğin en önemli şey neydi? | Exit ticket: what was the most important thing you learned today?')] },
      { title: s('Farklılaştırma | Differentiation'), items: [s('Destek: ilk iki soruyu görsel modelle çözün. | Support: solve the first two questions with a visual model.'), s('Zenginleştirme: öğrenci kendi problemini tasarlasın. | Extension: the student designs an original problem.')] },
    ],
  };
}

export type MessageTone = 'progress' | 'support' | 'homework';
export function draftMessage(tone: MessageTone, child: User, parent: User, attempts: Attempt[]): L {
  const name = child.name.split(' ')[0];
  const math = subjectSuccess(attempts, child.id, 'math');
  const weak = weakTopics(attempts, child.id, topics.filter((t) => t.subjectId === 'math'), 1)[0]?.topic ?? getTopic('m6-frac-add')!;
  const hi = `Merhaba ${parent.name}, | Hello ${parent.name},`.split(' | ');
  if (tone === 'progress') return { tr: `${hi[0]} ${name} ${getSubject('math').title.tr} dersinde güzel ilerliyor; güncel başarısı %${math}. Emeği için kendisini kutluyorum.`, en: `${hi[1]} ${name} is making good progress in ${getSubject('math').title.en}, currently at ${math}%. I would like to congratulate ${name} on the effort.` };
  if (tone === 'support') return { tr: `${hi[0]} ${name} “${weak.title.tr}” konusunda kısa bir tekrara ihtiyaç duyuyor. Cezeri AI’daki videoyu izleyip Mizan ile 10 dakika çalışması yeterli olur.`, en: `${hi[1]} ${name} would benefit from a short review of “${weak.title.en}”. Watching the video in Cezeri AI and ten minutes with Mizan will be enough.` };
  return { tr: `${hi[0]} ${name} için yeni bir matematik çalışması atadım. Hafta sonuna kadar tamamlamasını rica ederim. İyi çalışmalar.`, en: `${hi[1]} I have assigned a new maths task to ${name}. Please make sure it is completed by the weekend. Best wishes.` };
}
