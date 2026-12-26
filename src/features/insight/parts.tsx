import { router } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { getSubject, subjects, type SubjectId } from '@/content';
import { PASS, topicMastery, weeklyTrend, type BadgeId } from '@/domain/analytics';
import type { Attempt } from '@/domain/types';
import { useT } from '@/i18n';
import { c, font, radius } from '@/theme/tokens';
import { Bars, Trend } from '@/ui/charts';
import { Bar, Card, Choice, Empty, Head, Icon, Row, Tag, Txt } from '@/ui/kit';

import type { Learner } from './useLearner';

export const SubjectDot = ({ id, size = 44 }: { id: SubjectId; size?: number }) => {
  const s = getSubject(id);
  return (
    <View style={{ width: size, height: size, borderRadius: radius.m, backgroundColor: s.wash, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={s.icon} size={size * 0.54} color={s.color} />
    </View>
  );
};

/** Score written out with its verdict icon, never colour alone. */
export const Score = ({ value }: { value: number }) => {
  const { t } = useT();
  const ok = value >= PASS;
  return <Tag tone={ok ? 'good' : value >= 50 ? 'warn' : 'bad'} icon={ok ? 'check' : 'arrow-up-thin'} text={t('pct', { n: value })} />;
};

/** Weekly trend with a subject filter. */
export function TrendCard({ x }: { x: Learner }) {
  const { t, l } = useT();
  const [sub, setSub] = useState<SubjectId | 'all'>('all');
  const data = sub === 'all' ? x.trend : weeklyTrend(x.attempts, [x.user!.id], x.now, 8, sub);
  return (
    <Card style={{ gap: 14 }}>
      <Head title={t('prog.weekly')} />
      <Choice value={sub} onChange={setSub} options={[{ id: 'all', label: t('all') }, ...subjects.map((s) => ({ id: s.id, label: l(s.title) }))]} />
      {data.length ? <Trend data={data} color={sub === 'all' ? '#1F6FB2' : getSubject(sub).color} height={210} /> : <Txt>{t('prog.noResult')}</Txt>}
    </Card>
  );
}

export function SubjectCard({ x }: { x: Learner }) {
  const { t, l } = useT();
  return (
    <Card style={{ gap: 16 }}>
      <Head title={t('prog.bySubject')} sub={t('prog.bySubjectText')} />
      <Bars rows={x.bySubject.map(({ subject: s, value }) => ({ id: s.id, label: l(s.title), value, color: s.color }))} />
    </Card>
  );
}

export function WeakList({ x, title, onOpen }: { x: Learner; title: string; onOpen?: (topicId: string) => void }) {
  const { t, l } = useT();
  if (!x.weak.length) return <Empty icon="check-decagram-outline" title={t('st.weakNone')} text={t('st.weakNoneText')} />;
  return (
    <Card style={{ gap: 4 }}>
      <Txt v="h2">{title}</Txt>
      {x.weak.map(({ topic, mastery }, i) => (
        <Row key={topic.id} last={i === x.weak.length - 1} left={<SubjectDot id={topic.subjectId} />} title={l(topic.title)} sub={l(getSubject(topic.subjectId).title)} right={<Score value={mastery} />} onPress={onOpen && (() => onOpen(topic.id))} />
      ))}
    </Card>
  );
}

export function TopicMastery({ x }: { x: Learner }) {
  const { t, l } = useT();
  const [sub, setSub] = useState<SubjectId>('math');
  const list = x.topics.filter((k) => k.subjectId === sub).map((k) => ({ k, v: topicMastery(x.attempts, x.user!.id, k.id) }));
  return (
    <Card style={{ gap: 14 }}>
      <Head title={t('prog.topics')} />
      <Choice value={sub} onChange={setSub} options={subjects.map((s) => ({ id: s.id, label: l(s.title) }))} />
      {list.length === 0 && <Txt>{t('prog.noResult')}</Txt>}
      <Bars rows={list.map(({ k, v }) => ({ id: k.id, label: l(k.title), value: v, color: getSubject(sub).color }))} />
    </Card>
  );
}

export function ResultRows({ list, onOpen }: { list: Attempt[]; onOpen?: (a: Attempt) => void }) {
  const { t, l, ago } = useT();
  return (
    <View>
      {list.map((a, i) => (
        <Row key={a.id} last={i === list.length - 1} left={<SubjectDot id={a.subjectId} />} title={l(a.title)} sub={`${t(`kind.${a.kind}`)}, ${t('prog.score', { c: a.correct, n: a.total })}, ${ago(a.at)}`} right={<Score value={a.score} />} onPress={onOpen && (() => onOpen(a))} />
      ))}
    </View>
  );
}

const BADGE_ICON: Record<BadgeId, string> = { first: 'water', perfect: 'scale-balance', five: 'cog', streak: 'timer-sand', curious: 'lightbulb-on', homework: 'clipboard-check', explorer: 'compass', climber: 'waves-arrow-up' };
/** Gear-shaped medals; locked ones show how to earn them. */
export function BadgeWall({ x }: { x: Learner }) {
  const { t } = useT();
  const ids = Object.keys(x.badges) as BadgeId[];
  return (
    <Card style={{ gap: 16 }}>
      <Head title={t('profile.badges')} sub={t('badge.n', { a: ids.filter((b) => x.badges[b]).length, b: ids.length })} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 18 }}>
        {ids.map((b) => {
          const on = x.badges[b];
          return (
            <View key={b} accessible accessibilityLabel={`${t(`badge.${b}`)}. ${t(`badge.${b}.d`)}. ${t(on ? 'badge.got' : 'badge.not')}`} style={{ width: '25%', minWidth: 78, flexGrow: 1, alignItems: 'center', gap: 5, paddingHorizontal: 4 }}>
              <View style={{ width: 66, height: 66, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ position: 'absolute' }}><Icon name={on ? 'octagram' : 'octagram-outline'} size={66} color={on ? c.goldBright : '#C3CDD4'} /></View>
                <Icon name={BADGE_ICON[b]} size={27} color={on ? c.deep : '#8799A5'} />
              </View>
              <Text style={{ fontFamily: font.bold, fontSize: 14, lineHeight: 17, color: on ? c.deep : c.muted, textAlign: 'center' }}>{t(`badge.${b}`)}</Text>
              <Text style={{ fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: c.muted, textAlign: 'center' }}>{t(`badge.${b}.d`)}</Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

export function LevelBar({ x, dark }: { x: Learner; dark?: boolean }) {
  const { t } = useT();
  const { level, into, need } = x.level;
  return (
    <View style={{ gap: 7 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
        <Txt v="label" color={dark ? c.white : c.deep}>{t('st.level', { n: level })}</Txt>
        <Txt v="label" color={dark ? c.onNavySoft : c.muted}>{t('st.xp', { a: into, b: need })}</Txt>
      </View>
      <Bar value={(into / need) * 100} color={c.goldBright} track={dark ? c.navyLine : undefined} height={9} />
    </View>
  );
}

export const openLesson = (id: string) => router.push(`/lesson/${id}`);
