import type { L, Topic } from '@/content/types';

export type FlashCard = { id: string; front: L; back: L; more?: L };

/** Questions that only make sense next to their options cannot stand on a card. */
const NEEDS_OPTIONS = /^(Hangi|Doğru )|olan hangisidir|parola hangisidir|denktir|olabilir/;
/** "Term: meaning" in a key point becomes a card of its own. */
const split = (s: string) => /^([^:\d{][^:]{1,38}): (.+)$/.exec(s);

export function cardsOf(topic: Topic): FlashCard[] {
  const terms = topic.keyPoints.flatMap((k, i): FlashCard[] => {
    const tr = split(k.tr);
    const en = split(k.en);
    return tr && en ? [{ id: `k${i}`, front: { tr: tr[1], en: en[1] }, back: { tr: tr[2], en: en[2] } }] : [];
  });
  const asked = topic.questions.filter((q) => !NEEDS_OPTIONS.test(q.text.tr)).map((q): FlashCard => ({ id: q.id, front: q.text, back: q.options[q.answer], more: q.explain }));
  const core: FlashCard = { id: 'core', front: { tr: 'Bu konuda önce neyi hatırlamalısın?', en: 'What should you remember first about this topic?' }, back: topic.keyPoints[0], more: topic.keyPoints[1] };
  return terms.length + asked.length < 4 ? [core, ...terms, ...asked] : [...terms, ...asked];
}
