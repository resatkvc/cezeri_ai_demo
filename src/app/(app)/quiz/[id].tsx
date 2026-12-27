import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';

import { getSubject, getTopic, type Question } from '@/content';
import { assignmentState, today } from '@/domain/analytics';
import type { Assignment, Attempt } from '@/domain/types';
import { Option } from '@/features/tutor/Blocks';
import { useT } from '@/i18n';
import { useAttempts, useMe, useStore } from '@/store';
import { Portrait } from '@/teachers/Portrait';
import { c, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Appear, Bar, Btn, Card, Empty, Icon, MathText, Notice, Page, Tag, Txt } from '@/ui/kit';
import { firstPage } from '@/ui/shell';
import { WaterClock } from '@/ui/WaterClock';

const buzz = (ok: boolean) => {
  if (Platform.OS !== 'web') void Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
};

/** /quiz/<topic> is practice with instant feedback; ?task=<assignment> is graded homework or a timed exam. */
export default function QuizScreen() {
  const p = useLocalSearchParams<{ id: string; task?: string }>();
  const { t } = useT();
  const me = useMe();
  const task = useStore((s) => s.assignments.find((a) => a.id === p.task));
  const topic = getTopic(p.id);
  const [round, setRound] = useState(0);
  if (!topic || !me || (p.task && !task)) return <Page narrow><Empty icon="clipboard-remove-outline" title={t('quiz.gone')} text={t('quiz.goneText')} action={t('nav.home')} onAction={() => router.replace(firstPage() as never)} /></Page>;
  return <Quiz key={`${p.id}-${p.task ?? ''}-${round}`} task={task} questions={task?.questions ?? topic.questions} topicId={topic.id} onAgain={() => setRound((x) => x + 1)} />;
}

function Quiz({ task, questions, topicId, onAgain }: { task?: Assignment; questions: Question[]; topicId: string; onAgain: () => void }) {
  const { t, l } = useT();
  const me = useMe()!;
  const attempts = useAttempts();
  const topic = getTopic(topicId)!;
  const sub = getSubject(topic.subjectId);
  const isStudent = me.role === 'student';
  const exam = task?.kind === 'exam';
  const prior = task && isStudent ? assignmentState(task, attempts, me.id, 0).attempt : undefined;
  const [started, setStarted] = useState(!exam);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<Attempt | null>(null);
  const [left, setLeft] = useState((task?.minutes ?? 10) * 60);
  const [timeUp, setTimeUp] = useState(false);
  const sent = useRef(false);
  const visit = useStore((s) => s.visit);
  useEffect(() => {
    if (isStudent && !task) visit(me.id, topicId, 'quiz');
  }, [isStudent, task, me.id, topicId, visit]);
  const latest = useRef(picks);
  useEffect(() => {
    latest.current = picks;
  }, [picks]);

  const finish = useCallback(() => {
    if (sent.current) return;
    sent.current = true;
    const s = useStore.getState();
    const r = isStudent
      ? s.submitQuiz({ studentId: me.id, topicId, questions, picks: latest.current, assignmentId: task?.id })
      : // staff can preview a quiz without leaving a trace in the data
        ({ id: 'preview', studentId: me.id, topicId, subjectId: topic.subjectId, kind: 'quiz', title: topic.title, at: 0, total: questions.length, correct: questions.filter((q, k) => q.answer === latest.current[k]).length, score: Math.round((100 * questions.filter((q, k) => q.answer === latest.current[k]).length) / questions.length) } as Attempt);
    if (isStudent) s.togglePlan(today(), task ? `a-${task.id}` : `q-${topicId}`, true);
    buzz(r.score >= 50);
    setResult(r);
  }, [isStudent, me.id, topicId, questions, task, topic]);

  const running = exam && started && !result && !prior;
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + (task?.minutes ?? 10) * 60_000;
    const h = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(h);
        setTimeUp(true);
        finish();
      }
    }, 500);
    return () => clearInterval(h);
  }, [running, task?.minutes, finish]);

  if (result) return <Result r={result} questions={questions} picks={picks} timeUp={timeUp} graded={!!task} preview={!isStudent} onAgain={onAgain} />;
  if (prior)
    return (
      <Page narrow>
        <Empty icon="clipboard-check-outline" title={t('quiz.doneAlready')} text={`${l(prior.title)}: ${t('pct', { n: prior.score })}, ${t('quiz.score', { c: prior.correct, w: prior.total - prior.correct })}`} action={t('quiz.progress')} onAction={() => router.replace('/student/progress')} />
      </Page>
    );
  if (!started)
    return (
      <Page narrow>
        <Blueprint style={{ borderRadius: radius.l, padding: 28, alignItems: 'center', gap: 14 }}>
          <Portrait id={sub.teacherId} size={160} />
          <Txt v="h1" color={c.white} center>{l(task!.title)}</Txt>
          <Txt color={c.onNavySoft} center>{t('quiz.ready', { n: questions.length, m: task!.minutes ?? 10 })}</Txt>
          <Btn icon="timer-outline" title={t('quiz.start')} onPress={() => setStarted(true)} />
        </Blueprint>
      </Page>
    );

  const q = questions[i];
  const pick = picks[i];
  const last = i === questions.length - 1;
  const instant = !task;
  const set = (k: number) => setPicks((xs) => xs.map((x, n) => (n === i ? k : x)));
  const forward = () => {
    if (instant && !checked) {
      setChecked(true);
      buzz(pick === q.answer);
      return;
    }
    if (last) return finish();
    setI(i + 1);
    setChecked(false);
  };
  return (
    <Page narrow>
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt v="h3" color={c.deep} style={{ flexShrink: 1 }}>{l(task?.title ?? topic.title)}</Txt>
          {exam ? <Tag icon="timer-outline" tone={left < 60 ? 'bad' : 'gold'} text={t('quiz.left', { t: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` })} /> : <Tag text={t(task ? 'quiz.homework' : 'quiz.practice')} tone="gold" />}
        </View>
        <Bar value={((i + (checked ? 1 : 0)) / questions.length) * 100} color={sub.color} height={10} />
        <Txt v="small" color={c.muted}>{t('quiz.q', { i: i + 1, n: questions.length })}</Txt>
      </View>
      <Appear key={q.id} style={{ gap: 18 }}>
        <Card pad={22}><MathText v="h2" color={c.deep}>{l(q.text)}</MathText></Card>
        <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
          {q.options.map((o, k) => (
            <Option key={k} i={k} text={l(o)} disabled={checked} onPress={() => set(k)} state={checked ? (k === q.answer ? 'right' : k === pick ? 'wrong' : 'dim') : k === pick ? 'picked' : 'idle'} />
          ))}
        </View>
        {checked && (
          <Card style={{ gap: 8, backgroundColor: pick === q.answer ? c.goodWash : c.badWash, borderColor: 'transparent' }}>
            <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Icon name={pick === q.answer ? 'check-circle' : 'close-circle'} color={pick === q.answer ? c.good : c.bad} />
              <Txt v="h3" color={pick === q.answer ? c.good : c.bad}>{t(pick === q.answer ? 'quiz.right' : 'quiz.wrong')}</Txt>
            </View>
            <MathText color={c.ink}>{l(q.explain)}</MathText>
          </Card>
        )}
      </Appear>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {!instant && i > 0 && <Btn kind="outline" title={t('back')} onPress={() => setI(i - 1)} />}
        <Btn style={{ flex: 1 }} disabled={instant && pick === null} title={instant && !checked ? t('quiz.check') : last ? t('quiz.finish') : t('quiz.next')} onPress={forward} />
      </View>
    </Page>
  );
}

function Result({ r, questions, picks, timeUp, graded, preview, onAgain }: { r: Attempt; questions: Question[]; picks: (number | null)[]; timeUp: boolean; graded: boolean; preview: boolean; onAgain: () => void }) {
  const { t, l } = useT();
  const sub = getSubject(r.subjectId);
  return (
    <Page narrow>
      <Blueprint style={{ borderRadius: radius.l, padding: 24, alignItems: 'center', gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
          <WaterClock value={r.score / 100} label={t('pct', { n: r.score })} size={150} />
          <Portrait id={sub.teacherId} size={130} half />
        </View>
        <Txt v="display" color={c.white} center heading>{t(r.score >= 80 ? 'quiz.great' : r.score >= 50 ? 'quiz.good' : 'quiz.again')}</Txt>
        <Txt color={c.onNavySoft} center>{t('quiz.score', { c: r.correct, w: r.total - r.correct })}</Txt>
        {!preview && r.correct > 0 && <View style={{ alignItems: 'center' }}><Tag text={t('quiz.xp', { n: r.correct * 10 })} tone="gold" icon="star-four-points" /></View>}
      </Blueprint>
      {timeUp && <Notice tone="warn" title={t('quiz.timeup')} />}
      {!preview && <Notice tone="good" title={t('quiz.saved')} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {!preview && <Btn icon="chart-line" title={t('quiz.progress')} onPress={() => router.replace('/student/progress')} style={{ flexGrow: 1 }} />}
        {!graded && <Btn kind="outline" icon="refresh" title={t('quiz.retry')} onPress={onAgain} style={{ flexGrow: 1 }} />}
        <Btn kind="outline" icon="human-male-board" title={t('nav.tutor')} onPress={() => router.replace(`/tutor/${sub.teacherId}?topic=${r.topicId}`)} style={{ flexGrow: 1 }} />
      </View>
      <Txt v="h2">{t('quiz.review')}</Txt>
      <View style={{ gap: 12 }}>
        {questions.map((q, i) => {
          const ok = picks[i] === q.answer;
          return (
            <Card key={q.id} style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Icon name={ok ? 'check-circle' : 'close-circle'} color={ok ? c.good : c.bad} />
                <View style={{ flex: 1, gap: 6 }}>
                  <MathText bold color={c.deep}>{l(q.text)}</MathText>
                  <MathText v="small" color={ok ? c.good : c.bad}>{t('quiz.yours') + (picks[i] === null ? t('quiz.blank') : l(q.options[picks[i]!]))}</MathText>
                  {!ok && <MathText v="small" color={c.good}>{t('quiz.correct') + l(q.options[q.answer])}</MathText>}
                  <MathText v="small">{l(q.explain)}</MathText>
                </View>
              </View>
            </Card>
          );
        })}
      </View>
    </Page>
  );
}
