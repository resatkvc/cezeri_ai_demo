import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { getSubject } from '@/content';
import { ownsPackage, packages, priceOf, yearlySaving } from '@/domain/packages';
import type { PlanId } from '@/domain/types';
import { useChild } from '@/features/family/useChild';
import { SubjectDot, openLesson } from '@/features/insight/parts';
import { useT } from '@/i18n';
import { api } from '@/services/mockApi';
import { useStore, visibleTopics } from '@/store';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Btn, Card, Choice, Cols, Empty, Icon, Notice, Page, Row, Tap, Txt, useWide } from '@/ui/kit';

export default function PackageDetail() {
  const { t, l, money } = useT();
  const wide = useWide();
  const q = useLocalSearchParams<{ id: string; plan?: PlanId }>();
  const { me, child, first } = useChild();
  const { purchases, hiddenTopics } = useStore();
  const [plan, setPlan] = useState<PlanId>(q.plan === 'yearly' ? 'yearly' : 'monthly');
  const [card, setCard] = useState<'approved' | 'declined'>('approved');
  const [state, setState] = useState<'idle' | 'busy' | 'declined'>('idle');
  const p = packages.find((x) => x.id === q.id);
  if (!p || !child) return <Page narrow><Empty icon="package-variant-remove" title={t('mk.gone')} text={t('404.d')} action={t('mk.t')} onAction={() => router.replace('/market')} /></Page>;
  const topics = visibleTopics(hiddenTopics).filter((k) => !k.free && p.subjects.includes(k.subjectId));
  const owned = ownsPackage(p.id, purchases, child.id);
  const first1 = topics.find((k) => k.grade === 6) ?? topics[0];
  const price = money(priceOf(p, plan));

  const pay = async () => {
    setState('busy');
    try {
      await api.pay(card);
      useStore.getState().buy(p.id, plan, me.id, child.id);
      setState('idle');
    } catch {
      setState('declined');
    }
  };

  const head = (
          <View style={{ backgroundColor: p.color, borderRadius: radius.l, padding: 22, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            <Icon name={p.icon} size={46} color={c.white} />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt v="h1" color={c.white}>{l(p.title)}</Txt>
              <Txt color={c.white}>{l(p.tagline)}</Txt>
            </View>
          </View>
  );
  const info = (
    <>
          <Card style={{ gap: 13 }}>
            <Txt v="h2">{t('mk.what')}</Txt>
            {p.features.map((f) => <View key={f.en} style={{ flexDirection: 'row', gap: 11 }}><Icon name="check-circle-outline" color={c.good} /><Txt color={c.ink} style={{ flex: 1 }}>{l(f)}</Txt></View>)}
          </Card>
          <Card style={{ gap: 4 }}>
            <Txt v="h2">{t('mk.topics')}</Txt>
            {topics.map((k, i) => <Row key={k.id} last={i === topics.length - 1} left={<SubjectDot id={k.subjectId} />} title={l(k.title)} sub={`${l(getSubject(k.subjectId).title)}, ${t('courses.grade', { n: k.grade })}`} right={<Icon name={owned ? 'lock-open-variant-outline' : 'lock-outline'} color={owned ? c.good : c.muted} />} onPress={owned ? () => openLesson(k.id) : undefined} />)}
          </Card>
    </>
  );
  const buy = owned ? (
          <Blueprint style={{ borderRadius: radius.l, padding: 24, gap: 13, alignItems: 'center' }}>
            <TeacherLive id={getSubject(p.subjects[0]).teacherId} size={170} mood="happy" />
            <Icon name="lock-open-variant" size={34} color={c.goldBright} />
            <Txt v="h1" color={c.white} center>{t('pay.done')}</Txt>
            <Txt color={c.white} center>{t('pay.doneText', { n: topics.length, name: first })}</Txt>
            {first1 && <Btn icon="play" title={t('pay.go')} onPress={() => openLesson(first1.id)} />}
          </Blueprint>
        ) : (
          <Card style={{ gap: 16 }}>
            <Txt v="h2">{t('pay.t')}</Txt>
            <Notice tone="navy" title={t('pay.info')} />
            <Choice value={plan} onChange={setPlan} options={[{ id: 'monthly', label: t('mk.monthly') }, { id: 'yearly', label: `${t('mk.yearly')} (${t('mk.save', { n: yearlySaving(p) })})` }]} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
              <Txt>{t('pay.for', { name: child.name })}</Txt>
              <Txt v="h1" heading={false} color={c.deep}>{price}</Txt>
            </View>
            <Txt v="label" color={c.deep}>{t('pay.card')}</Txt>
            <View accessibilityRole="radiogroup" style={{ gap: 9 }}>
              {(['approved', 'declined'] as const).map((k) => (
                <Tap key={k} accessibilityRole="radio" accessibilityState={{ checked: card === k }} label={t(k === 'approved' ? 'pay.ok' : 'pay.bad')} onPress={() => { setCard(k); setState('idle'); }} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 56, borderRadius: radius.m, borderWidth: card === k ? 2 : 1, borderColor: card === k ? c.gold : '#C9D3DB', backgroundColor: card === k ? c.goldWash : c.white, paddingHorizontal: 14 }}>
                  <Icon name={card === k ? 'radiobox-marked' : 'radiobox-blank'} color={card === k ? c.goldInk : c.muted} />
                  <Txt color={c.deep} style={{ flex: 1 }}>{t(k === 'approved' ? 'pay.ok' : 'pay.bad')}</Txt>
                  <Icon name={k === 'approved' ? 'credit-card-check-outline' : 'credit-card-off-outline'} color={c.muted} />
                </Tap>
              ))}
            </View>
            {state === 'declined' && <Notice tone="bad" title={t('pay.no')} text={t('err.declined')} />}
            <Btn icon="lock-open-variant-outline" loading={state === 'busy'} title={t('pay.do', { x: price })} onPress={pay} />
          </Card>
        );
  // On phones the purchase comes before the long topic list.
  return <Page>{wide ? <Cols ratio={[1.2, 1]}><>{head}{info}</>{buy}</Cols> : <>{head}{buy}{info}</>}</Page>;
}
