import { router } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

import { getSubject, getTopic, teachers } from '@/content';
import type { PlanItem } from '@/domain/analytics';
import { TaskCard } from '@/features/insight/TaskCard';
import { LevelBar, SubjectDot, WeakList, openLesson } from '@/features/insight/parts';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { useMe, useStore } from '@/store';
import { Portrait } from '@/teachers/Portrait';
import { c, font, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Trend } from '@/ui/charts';
import { Appear, Card, Cols, Grid, Head, Icon, Page, Tag, Tap, Txt, useWide } from '@/ui/kit';
import { WaterClock } from '@/ui/WaterClock';

const PLAN_ICON: Record<PlanItem['kind'], string> = { assignment: 'clipboard-text-outline', review: 'refresh', video: 'play-circle-outline', quiz: 'pencil-outline', tutor: 'human-male-board' };

export default function StudentHome() {
  const { t, l } = useT();
  const wide = useWide();
  const me = useMe()!;
  const x = useLearner(me.id);
  const toggle = useStore((s) => s.togglePlan);
  const first = me.name.split(' ')[0];
  const left = x.plan.length - x.done;

  const open = (p: PlanItem) => {
    const topic = getTopic(p.topicId)!;
    if (p.kind === 'assignment') return router.push(`/quiz/${p.topicId}?task=${p.assignmentId}`);
    if (p.kind === 'quiz') return router.push(`/quiz/${p.topicId}`);
    if (p.kind === 'tutor') {
      toggle(x.date, p.id, true);
      return router.push(`/tutor/${getSubject(topic.subjectId).teacherId}?topic=${p.topicId}`);
    }
    return openLesson(p.topicId);
  };

  const last = x.recent ? getTopic(x.recent.topicId) : undefined;
  const resume = x.recent && last && {
    title: l(last.title),
    kind: t(`act.${x.recent.kind}`),
    href: { video: `/lesson/${last.id}`, cards: `/cards/${last.id}`, quiz: `/quiz/${last.id}`, tutor: `/tutor/${getSubject(last.subjectId).teacherId}?topic=${last.id}` }[x.recent.kind],
  };

  const hero = (
    <Blueprint gears style={{ paddingHorizontal: wide ? 32 : 18, paddingTop: wide ? 34 : 18, paddingBottom: wide ? 34 : 24 }}>
      <View style={{ width: '100%', maxWidth: 1116, alignSelf: 'center', flexDirection: wide ? 'row' : 'column', gap: wide ? 40 : 18, alignItems: wide ? 'center' : 'stretch' }}>
        <View style={{ flexDirection: 'row', gap: wide ? 26 : 14, alignItems: 'center', flex: wide ? 1 : undefined }}>
          <WaterClock value={x.plan.length ? x.done / x.plan.length : 1} label={t('st.planOf', { a: x.done, b: x.plan.length })} size={wide ? 190 : 126} />
          <View style={{ flex: 1, gap: 10 }}>
            <Txt v={wide ? 'display' : 'h1'} color={c.white} heading>{t('st.hello', { name: first })}</Txt>
            <Txt color={c.white}>{left ? t('st.planLeft', { n: left }) : t('st.planAll')}</Txt>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Icon name="fire" size={20} color={c.goldBright} />
              <Txt v="label" color={c.goldBright}>{t('st.streak', { n: x.streak })}</Txt>
            </View>
            <LevelBar x={x} dark />
          </View>
        </View>
        <View style={{ flex: wide ? 1.05 : undefined, gap: 9 }}>
          {resume && (
            <Tap onPress={() => router.push(resume.href as never)} label={`${t('go.t')}: ${resume.title}, ${resume.kind}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.m, backgroundColor: c.goldBright, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 6 }}>
              <Icon name="play-circle" size={34} color={c.deep} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.bold, fontSize: 16, lineHeight: 21, color: c.deep }}>{t('go.t')}</Text>
                <Txt v="small" color={c.deep}>{`${resume.title} · ${resume.kind}`}</Txt>
              </View>
              <Icon name="arrow-right" size={22} color={c.deep} />
            </Tap>
          )}
          <Txt v="h3" color={c.white}>{t('st.plan')}</Txt>
          {x.plan.map((p) => {
            const done = x.planDone.includes(p.id);
            const title = l(getTopic(p.topicId)!.title);
            return (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', borderRadius: radius.m, backgroundColor: done ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.11)', borderWidth: 1, borderColor: c.navyLine }}>
                <Tap accessibilityRole="checkbox" accessibilityState={{ checked: done }} label={t(done ? 'plan.uncheck' : 'plan.check', { x: `${t(`plan.${p.kind}`)}, ${title}` })} onPress={() => toggle(x.date, p.id)} style={{ width: 52, minHeight: 58, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={done ? 'water-check' : 'water-outline'} size={27} color={done ? '#7FD6E8' : c.onNavySoft} />
                </Tap>
                <Tap onPress={() => open(p)} label={`${t(`plan.${p.kind}`)}: ${title}`} style={{ flex: 1, minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 13, paddingVertical: 7 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.bold, fontSize: 16, lineHeight: 20, color: done ? c.onNavySoft : c.white, textDecorationLine: done ? 'line-through' : 'none' }}>{title}</Text>
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <Icon name={PLAN_ICON[p.kind]} size={15} color={c.onNavySoft} />
                      <Txt v="small" color={c.onNavySoft}>{`${t(`plan.${p.kind}`)}, ${t('minutes', { n: p.minutes })}`}</Txt>
                    </View>
                  </View>
                  <Icon name="arrow-right" size={20} color={c.goldBright} />
                </Tap>
              </View>
            );
          })}
        </View>
      </View>
    </Blueprint>
  );

  return (
    <Page hero={hero}>
      <View style={{ gap: 12 }}>
        <Head title={t('tutor.pick')} action={t('seeAll')} onAction={() => router.navigate('/tutor')} />
        <View style={{ flexDirection: 'row', gap: wide ? 14 : 8 }}>
          {teachers.map((p, i) => (
            <Appear key={p.id} i={i} style={{ flex: 1 }}>
              <Tap onPress={() => router.push(`/tutor/${p.id}`)} label={`${t('tutor.meet', { name: p.name })}, ${l(getSubject(p.subjects[0]).title)}`} style={{ backgroundColor: getSubject(p.subjects[0]).wash, borderRadius: radius.l, alignItems: 'center', overflow: 'hidden', paddingTop: 8 }}>
                <Portrait id={p.id} size={wide ? 128 : 76} />
                <View style={{ alignSelf: 'stretch', backgroundColor: c.white, borderTopWidth: 1, borderColor: c.line, alignItems: 'center', paddingVertical: 8 }}>
                  <Txt v="h3" color={c.deep}>{p.name}</Txt>
                  <Txt v="small" color={c.muted} lines={1}>{l(getSubject(p.subjects[0]).title)}</Txt>
                </View>
              </Tap>
            </Appear>
          ))}
        </View>
      </View>
      <Cols ratio={[1.35, 1]}>
        <>
          <Card style={{ gap: 12 }}>
            <Head title={t('st.trend')} sub={x.gain > 0 ? t('st.trendUp', { n: x.gain }) : t('st.trendFlat')} action={t('seeAll')} onAction={() => router.navigate('/student/progress')} />
            <Trend data={x.trend} />
          </Card>
          {x.todo.length > 0 && (
            <View style={{ gap: 12 }}>
              <Head title={t('st.due')} action={t('seeAll')} onAction={() => router.navigate('/student/tasks')} />
              {x.todo.slice(0, 2).map((k) => <TaskCard key={k.a.id} {...k} />)}
            </View>
          )}
        </>
        <WeakList x={x} title={t('st.weak')} onOpen={openLesson} />
      </Cols>
      <View style={{ gap: 12 }}>
        <Head title={t('st.subjects')} action={t('seeAll')} onAction={() => router.navigate('/student/courses')} />
        <Grid min={wide ? 300 : 158} gap={12}>
          {x.bySubject.map(({ subject: s, value }) => (
            <Tap key={s.id} onPress={() => router.push(`/student/courses/${s.id}`)} label={`${l(s.title)}, ${value === null ? t('noData') : t('pct', { n: value })}`} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: c.white, borderWidth: 1, borderColor: c.line, borderRadius: radius.l, padding: 13 }}>
              <SubjectDot id={s.id} />
              <View style={{ flex: 1 }}>
                <Txt v="label" color={c.deep}>{l(s.title)}</Txt>
                <Txt v="small" color={c.muted}>{value === null ? t('noData') : t('pct', { n: value })}</Txt>
              </View>
            </Tap>
          ))}
        </Grid>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><Tag text={t('shell.demo')} tone="gold" /><Txt v="small" style={{ flex: 1 }}>{t('tutor.demoText')}</Txt></View>
    </Page>
  );
}
