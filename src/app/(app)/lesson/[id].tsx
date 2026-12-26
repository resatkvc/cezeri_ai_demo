import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';

import { getSubject, getTeacher, getTopic, units } from '@/content';
import { today, topicMastery } from '@/domain/analytics';
import { hasAccess, packageFor } from '@/domain/packages';
import { ScenePlayer } from '@/features/learn/ScenePlayer';
import { PointList, StepList } from '@/features/tutor/Blocks';
import { useT } from '@/i18n';
import { openPdf } from '@/services/openPdf';
import { say, stopVoice, useVoice } from '@/services/voice';
import { useAttempts, useMe, useStore } from '@/store';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, radius } from '@/theme/tokens';
import { BoardPicture } from '@/ui/Board';
import { Blueprint } from '@/ui/brand';
import { Bar, Btn, Card, Choice, Cols, Empty, Icon, MathText, Notice, Page, Tap, Txt } from '@/ui/kit';
import { LessonVideo } from '@/ui/LessonVideo';

export default function Lesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, l, lang } = useT();
  const me = useMe();
  const attempts = useAttempts();
  const { purchases, hiddenTopics, rate } = useStore();
  const [mode, setMode] = useState<'video' | 'scenes'>('video');
  const [steps, setSteps] = useState(1);
  const [pdfErr, setPdfErr] = useState(false);
  const topic = getTopic(id);
  useFocusEffect(useCallback(() => stopVoice, []));
  const reading = useVoice((v) => !!v.id?.includes('-summary'));
  if (!topic || !me || (me.role !== 'admin' && hiddenTopics.includes(id))) return <Page narrow><Empty icon="book-off-outline" title={t('404.t')} text={t('404.d')} action={t('nav.home')} onAction={() => router.replace('/')} /></Page>;

  const sub = getSubject(topic.subjectId);
  const teacher = getTeacher(sub.teacherId);
  const learner = me.role === 'student' || me.role === 'parent';
  const studentId = me.childId ?? me.id;
  const pack = packageFor(topic.subjectId);
  const locked = learner && !hasAccess(topic, purchases, studentId);
  const mastery = learner ? topicMastery(attempts, studentId, topic.id) : null;
  const watched = () => {
    if (me.role !== 'student') return;
    const s = useStore.getState();
    s.markWatched(me.id, topic.id);
    s.togglePlan(today(), `v-${topic.id}`, true);
  };

  const head = (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Icon name={sub.icon} size={20} color={sub.color} />
        <Txt v="label" color={c.body}>{`${l(sub.title)}, ${l(units.find((u) => u.id === topic.unitId)!.title)}`}</Txt>
      </View>
      <Txt v="display" heading>{l(topic.title)}</Txt>
      <Txt>{l(topic.goal)}</Txt>
    </View>
  );
  if (locked)
    return (
      <Page narrow>
        {head}
        <Blueprint style={{ borderRadius: radius.l, padding: 26, alignItems: 'center', gap: 14 }}>
          <TeacherLive id={teacher.id} size={150} bust mood="happy" />
          <Icon name="lock-outline" size={30} color={c.goldBright} />
          <Txt v="h2" color={c.white} center>{t('lock.t', { p: l(pack.title) })}</Txt>
          <Txt color={c.onNavySoft} center style={{ maxWidth: 460 }}>{t('lock.student')}</Txt>
          <Btn icon="package-variant" title={t('lock.do')} onPress={() => router.push(`/market/${pack.id}`)} />
        </Blueprint>
      </Page>
    );

  return (
    <Page>
      {head}
      <Cols ratio={[1.5, 1]}>
        <>
          <Choice value={mode} onChange={(m) => { stopVoice(); setMode(m); }} options={[{ id: 'video', label: t('tutor.video'), icon: 'play-circle-outline' }, { id: 'scenes', label: t('tutor.lesson'), icon: 'account-voice' }]} />
          {mode === 'video' ? <LessonVideo topic={topic} onWatched={watched} /> : <ScenePlayer key={topic.id} topic={topic} onDone={watched} />}
          <Card style={{ gap: 14 }}>
            <Txt v="h2">{t('lesson.summary')}</Txt>
            <MathText>{l(topic.summary)}</MathText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Btn small kind="outline" icon={reading ? 'stop' : 'volume-high'} title={t(reading ? 'tutor.stop' : 'lesson.readAloud')} onPress={() => (reading ? stopVoice() : void say(`${teacher.id}-summary`, l(topic.summary), lang, teacher.id, rate))} />
              <Btn small kind="outline" icon="file-pdf-box" title={t('lesson.pdf')} onPress={() => { setPdfErr(false); openPdf(topic.id, lang).catch(() => setPdfErr(true)); }} />
            </View>
            {pdfErr && <Notice tone="bad" title={t('lesson.pdfErr')} />}
            <Txt v="h3" color={c.deep}>{t('lesson.points')}</Txt>
            <PointList items={topic.keyPoints} />
          </Card>
          <Card style={{ gap: 14 }}>
            <Txt v="h2">{t('lesson.example')}</Txt>
            <MathText bold color={c.deep}>{l(topic.example.question)}</MathText>
            <StepList items={topic.example.steps.slice(0, steps)} />
            {steps < topic.example.steps.length ? <Btn small kind="navy" icon="arrow-down" title={t('lesson.showStep')} onPress={() => setSteps(steps + 1)} style={{ alignSelf: 'flex-start' }} /> : topic.example.visual && <BoardPicture spec={topic.example.visual} />}
          </Card>
        </>
        <>
          {mastery !== null && (
            <Card style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Txt v="h3" color={c.deep}>{t('lesson.mastery')}</Txt>
                <Txt v="h3" color={c.deep}>{t('pct', { n: mastery })}</Txt>
              </View>
              <Bar value={mastery} color={sub.color} height={10} />
            </Card>
          )}
          {me.role !== 'parent' && (
            <Card style={{ gap: 10, backgroundColor: c.goldWash, borderColor: '#EFD9A4' }}>
              <Txt v="h2">{t('lesson.quiz')}</Txt>
              <Txt>{t('lesson.quizText', { n: topic.questions.length })}</Txt>
              <Btn icon="pencil-outline" title={t('start')} onPress={() => { stopVoice(); router.push(`/quiz/${topic.id}`); }} />
            </Card>
          )}
          <Tap onPress={() => { stopVoice(); router.push(`/tutor/${teacher.id}?topic=${topic.id}`); }} label={t('lesson.ask', { name: teacher.name })} style={{ borderRadius: radius.l, overflow: 'hidden' }}>
            <Blueprint animate={false} style={{ flexDirection: 'row', alignItems: 'flex-end', paddingRight: 16 }}>
              <TeacherLive id={teacher.id} size={122} bust mood="happy" />
              <View style={{ flex: 1, gap: 4, paddingVertical: 18 }}>
                <Txt v="h3" color={c.white}>{t('lesson.ask', { name: teacher.name })}</Txt>
                <Txt v="small" color={c.onNavySoft}>{l(teacher.style)}</Txt>
              </View>
              <View style={{ alignSelf: 'center' }}><Icon name="arrow-right" color={c.goldBright} /></View>
            </Blueprint>
          </Tap>
        </>
      </Cols>
    </Page>
  );
}
