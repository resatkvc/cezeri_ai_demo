import { Redirect, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FlipInYRight } from 'react-native-reanimated';

import { getTopic, type Topic } from '@/content';
import { cardsOf } from '@/domain/cards';
import { hasAccess } from '@/domain/packages';
import { useT } from '@/i18n';
import { useMe, useStore } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Bar, Btn, Card, Empty, Icon, MathText, Page, Tap, Txt } from '@/ui/kit';
import { firstPage } from '@/ui/shell';
import { WaterClock } from '@/ui/WaterClock';

export default function CardsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
  const me = useMe();
  const purchases = useStore((s) => s.purchases);
  const hidden = useStore((s) => s.hiddenTopics);
  const [round, setRound] = useState(0);
  const topic = getTopic(id);
  if (!topic || !me || (me.role !== 'admin' && hidden.includes(id))) return <Page narrow><Empty icon="book-off-outline" title={t('404.t')} text={t('404.d')} action={t('nav.home')} onAction={() => router.replace(firstPage() as never)} /></Page>;
  if ((me.role === 'student' || me.role === 'parent') && !hasAccess(topic, purchases, me.childId ?? me.id)) return <Redirect href={`/lesson/${id}`} />;
  return <Deck key={`${id}-${round}`} topic={topic} student={me.role === 'student' ? me.id : null} onAgain={() => setRound(round + 1)} />;
}

/** Say it, turn it, judge yourself. A card you did not know comes back at the end. */
function Deck({ topic, student, onAgain }: { topic: Topic; student: string | null; onAgain: () => void }) {
  const { t, l } = useT();
  const { visit, finishCards } = useStore.getState();
  const [cards] = useState(() => cardsOf(topic));
  const [queue, setQueue] = useState(cards);
  const [missed, setMissed] = useState<string[]>([]);
  const [turned, setTurned] = useState(false);
  const known = cards.length - queue.length;
  const card = queue[0];
  useEffect(() => {
    if (student) visit(student, topic.id, 'cards');
  }, [student, topic.id, visit]);
  useEffect(() => {
    if (!card && student) finishCards(student, topic.id);
  }, [card, student, topic.id, finishCards]);

  const judge = (ok: boolean) => {
    if (!ok && !missed.includes(card.id)) setMissed([...missed, card.id]);
    setQueue(ok ? queue.slice(1) : [...queue.slice(1), card]);
    setTurned(false);
  };
  if (!card)
    return (
      <Page narrow>
        <Card style={{ alignItems: 'center', gap: 14, backgroundColor: c.navy }}>
          <WaterClock value={1} label={`${cards.length} / ${cards.length}`} size={150} />
          <Txt v="h1" color={c.white} center>{t('cards.done')}</Txt>
          <Txt color={c.onNavySoft} center>{t('cards.doneText', { n: cards.length, k: cards.length - missed.length })}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {student && <Btn icon="pencil-outline" title={t('class.quiz')} onPress={() => router.replace(`/quiz/${topic.id}`)} />}
            <Btn kind="onNavy" icon="restart" title={t('cards.restart')} onPress={onAgain} />
          </View>
        </Card>
      </Page>
    );
  return (
    <Page narrow>
      <View style={{ gap: 8 }}>
        <Txt v="h1">{l(topic.title)}</Txt>
        <Txt v="label" color={c.muted}>{t('cards.n', { i: known + 1, n: cards.length })}</Txt>
        <Bar value={(known / cards.length) * 100} height={10} />
      </View>
      <Animated.View key={`${card.id}-${queue.length}-${missed.length}-${turned}`} entering={FlipInYRight.duration(260)}>
        <Tap onPress={() => setTurned(!turned)} label={turned ? `${l(card.back)}. ${card.more ? l(card.more) : ''}`.replace(/[{}]/g, '') : `${l(card.front)}. ${t('cards.turn')}`.replace(/[{}]/g, '')} style={{ minHeight: 280, borderRadius: radius.l, padding: 26, gap: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: turned ? c.white : c.navy, borderWidth: 2, borderColor: c.gold }}>
          {turned ? (
            <>
              <MathText v="h1" color={c.deep} center>{l(card.back)}</MathText>
              {card.more && <MathText center>{l(card.more)}</MathText>}
            </>
          ) : (
            <>
              <Icon name="cards-outline" size={34} color={c.goldBright} />
              <MathText v="h1" color={c.white} center>{l(card.front)}</MathText>
              <Txt v="small" color={c.onNavySoft} center>{t('cards.hint')}</Txt>
            </>
          )}
        </Tap>
      </Animated.View>
      {turned ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn kind="outline" icon="refresh" title={t('cards.again')} onPress={() => judge(false)} style={{ flex: 1, paddingHorizontal: 10 }} />
          <Btn icon="check" title={t('cards.know')} onPress={() => judge(true)} style={{ flex: 1, paddingHorizontal: 10 }} />
        </View>
      ) : (
        <Btn kind="navy" icon="rotate-3d-variant" title={t('cards.turn')} onPress={() => setTurned(true)} />
      )}
    </Page>
  );
}
