import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { getSubject } from '@/content';
import { hasAccess } from '@/domain/packages';
import { useChild } from '@/features/family/useChild';
import { ResultRows, WeakList, openLesson } from '@/features/insight/parts';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { parentChips } from '@/services/ai/assistants';
import { useStore, visibleTopics } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Trend } from '@/ui/charts';
import { Avatar, Btn, Card, Chip, Cols, Head, Icon, Page, Tap, Txt, styles, useWide } from '@/ui/kit';
import { WaterClock } from '@/ui/WaterClock';

export default function ParentHome() {
  const { t, l, ago } = useT();
  const wide = useWide();
  const { me, child, first } = useChild();
  const x = useLearner(child?.id ?? '');
  const { messages, users, purchases, hiddenTopics } = useStore();
  const last = messages.filter((m) => m.to === me.id).sort((a, b) => b.at - a.at)[0];
  const sender = users.find((u) => u.id === last?.from);
  const locked = visibleTopics(hiddenTopics).filter((k) => !hasAccess(k, purchases, child?.id ?? '')).length;
  const n = x.trend.length;
  const diff = n > 1 ? x.trend[n - 1].value - x.trend[n - 2].value : 0;
  const facts: [string, string, string][] = [
    ['gauge', t('pa.overall'), x.overall === null ? t('noData') : t('pct', { n: x.overall })],
    [diff < 0 ? 'trending-down' : 'trending-up', t('pa.week'), t('pa.points', { n: `${diff > 0 ? '+' : ''}${diff}` })],
    ['clipboard-text-clock-outline', t('pa.open'), String(x.todo.length)],
  ];
  const hero = (
    <Blueprint style={{ paddingHorizontal: wide ? 32 : 18, paddingVertical: wide ? 30 : 20 }}>
      <View style={{ width: '100%', maxWidth: 1116, alignSelf: 'center', flexDirection: 'row', gap: wide ? 34 : 14, alignItems: 'center' }}>
        <WaterClock value={x.plan.length ? x.done / x.plan.length : 1} label={t('st.planOf', { a: x.done, b: x.plan.length })} size={wide ? 164 : 112} />
        <View style={{ flex: 1, gap: 12 }}>
          <Txt v={wide ? 'display' : 'h1'} color={c.white} heading>{t('pa.hello', { name: me.name.split(' ')[0] })}</Txt>
          <Txt color={c.white}>{t('pa.lead', { child: first, a: x.done, b: x.plan.length })}</Txt>
          {wide && <Facts facts={facts} />}
        </View>
      </View>
      {!wide && <View style={{ marginTop: 16 }}><Facts facts={facts} /></View>}
    </Blueprint>
  );
  return (
    <Page hero={hero}>
      <View style={{ backgroundColor: c.goldWash, borderRadius: radius.l, padding: 18, gap: 12 }}>
        <View style={styles.row}>
          <Icon name="robot-happy-outline" size={26} color={c.goldInk} />
          <Txt v="h2">{t('pa.ask')}</Txt>
        </View>
        <View style={styles.wrap}>
          {(['week', 'weak', 'help'] as const).map((k) => <Chip key={k} text={l(parentChips[k])} onPress={() => router.push(`/parent/assistant?q=${k}`)} />)}
        </View>
      </View>
      <Cols ratio={[1.35, 1]}>
        <>
          <Card style={{ gap: 12 }}>
            <Head title={t('prog.weekly')} action={t('seeAll')} onAction={() => router.navigate('/parent/progress')} />
            <Trend data={x.trend} />
          </Card>
          <Card style={{ gap: 4 }}>
            <Head title={t('pa.latest')} action={t('seeAll')} onAction={() => router.navigate('/parent/results')} />
            <ResultRows list={x.mine.slice(0, 4)} />
          </Card>
        </>
        <>
          <Card style={{ gap: 12 }}>
            <Head title={t('pa.teacher')} action={t('seeAll')} onAction={() => router.navigate('/messages')} />
            {last && sender ? (
              <>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Avatar name={sender.name} />
                  <View style={{ flex: 1 }}>
                    <Txt v="h3" color={c.deep}>{sender.name}</Txt>
                    <Txt v="small" color={c.muted}>{[sender.subjectId ? t('chat.teacherOf', { x: l(getSubject(sender.subjectId).title) }) : '', ago(last.at)].filter(Boolean).join(', ')}</Txt>
                  </View>
                </View>
                <Txt>{l(last.text)}</Txt>
                <Btn small kind="outline" icon="reply" title={t('pa.reply')} onPress={() => router.push(`/messages?to=${sender.id}`)} style={{ alignSelf: 'flex-start' }} />
              </>
            ) : <Txt>{t('pa.noMsg')}</Txt>}
          </Card>
          <WeakList x={x} title={t('pa.weak')} onOpen={openLesson} />
          {locked > 0 && (
            <Tap onPress={() => router.navigate('/market')} label={t('pa.pack')} style={{ borderRadius: radius.l, overflow: 'hidden' }}>
              <Blueprint animate={false} style={{ padding: 18, flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                <Icon name="lock-open-variant-outline" size={30} color={c.goldBright} />
                <View style={{ flex: 1 }}>
                  <Txt v="h3" color={c.white}>{t('pa.pack')}</Txt>
                  <Txt v="small" color={c.onNavySoft}>{t('pa.packText', { n: locked })}</Txt>
                </View>
                <Icon name="arrow-right" color={c.goldBright} />
              </Blueprint>
            </Tap>
          )}
        </>
      </Cols>
    </Page>
  );
}

const Facts = ({ facts }: { facts: [string, string, string][] }) => (
  <View style={{ flexDirection: 'row', gap: 16, borderTopWidth: 1, borderColor: c.navyLine, paddingTop: 14 }}>
    {facts.map(([icon, k, v]) => (
      <View key={k} style={{ flex: 1, gap: 2 }}>
        <Icon name={icon} size={20} color={c.goldBright} />
        <Txt v="h2" color={c.white} heading={false}>{v}</Txt>
        <Txt v="small" color={c.onNavySoft}>{k}</Txt>
      </View>
    ))}
  </View>
);
