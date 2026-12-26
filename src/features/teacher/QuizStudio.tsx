import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { getTopic, topicsOf, type Question, type SubjectId } from '@/content';
import { Option, StepList } from '@/features/tutor/Blocks';
import { useT } from '@/i18n';
import { canGenerate, generateQuestion, generateSet, type GenQuestion, type Level } from '@/services/ai/generator';
import { wait } from '@/services/mockApi';
import { classes, useMe, useStore } from '@/store';
import { c } from '@/theme/tokens';
import { BoardPicture } from '@/ui/Board';
import { Appear, Btn, Card, Choice, Cols, Empty, Field, IconBtn, MathText, Notice, Reveal, Sheet, Txt } from '@/ui/kit';

import { ClassPicker, Labelled, TopicPicker, Working } from './parts';

type Draft = Question & Partial<Pick<GenQuestion, 'steps' | 'visual'>>;

export function QuizStudio({ subjectId }: { subjectId: SubjectId }) {
  const { t, l, lang } = useT();
  const me = useMe()!;
  const [topic, setTopic] = useState(() => topicsOf(subjectId, 6)[0]);
  const [source, setSource] = useState<'ai' | 'bank'>('ai');
  const [level, setLevel] = useState<Level>('medium');
  const [count, setCount] = useState('5');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<Draft[]>([]);
  const [few, setFew] = useState(false);
  const [edit, setEdit] = useState<Draft | null>(null);
  const [assign, setAssign] = useState(false);
  const smart = canGenerate(topic.id);

  const make = async () => {
    setBusy(true);
    setList([]);
    await wait(source === 'ai' ? 1500 : 350);
    const n = Number(count);
    const qs: Draft[] = source === 'ai' ? generateSet(topic.id, n, level, Date.now() % 1_000_000) : getTopic(topic.id)!.questions.slice(0, n);
    if (source === 'ai') useStore.getState().countAi('questions');
    setList(qs);
    setFew(qs.length < n);
    setBusy(false);
  };
  const swap = (i: number) => {
    useStore.getState().countAi('questions');
    setList((xs) => {
      for (let k = 0; k < 30; k++) {
        const q = generateQuestion(topic.id, (Date.now() + k * 131) % 1_000_000, level);
        if (!xs.some((x) => x.text.tr === q.text.tr)) return xs.map((x, n) => (n === i ? q : x));
      }
      return xs;
    });
  };
  const saveEdit = () => {
    if (!edit) return;
    // An edited question no longer matches its generated drawing, steps or explanation.
    const right = edit.options[edit.answer];
    const explain = { tr: `Doğru cevap: ${right.tr}`, en: `Correct answer: ${right.en}` };
    setList((xs) => xs.map((x) => (x.id === edit.id ? { ...edit, explain, visual: undefined, steps: undefined } : x)));
    setEdit(null);
  };

  return (
    <>
      <Cols ratio={[1, 1.5]}>
        <Card style={{ gap: 18 }}>
          <TopicPicker value={topic} subjectId={subjectId} onChange={(k) => { setTopic(k); setList([]); }} />
          <Labelled label={t('studio.source')}><Choice value={source} onChange={setSource} options={[{ id: 'ai', label: t('studio.ai'), icon: 'creation' }, { id: 'bank', label: t('studio.bank'), icon: 'bookshelf' }]} /></Labelled>
          <Labelled label={t('studio.count')}><Choice value={count} onChange={setCount} options={['3', '5', '8', '10'].map((n) => ({ id: n, label: n }))} /></Labelled>
          {source === 'ai' && smart && <Labelled label={t('studio.level')}><Choice value={level} onChange={setLevel} options={(['easy', 'medium', 'hard'] as const).map((k) => ({ id: k, label: t(`level.${k}`) }))} /></Labelled>}
          <Btn icon={source === 'ai' ? 'creation' : 'playlist-plus'} title={t('studio.make')} loading={busy} onPress={make} />
        </Card>
        <Reveal when={busy ? 'busy' : list.length ? 'done' : null}>
          {busy ? <Working text={t('studio.busy')} /> : !list.length ? <Empty icon="head-question-outline" title={t('studio.empty')} text={t('studio.emptyText')} /> : (
            <>
              {few && <Notice tone="navy" title={t('studio.fewer', { n: list.length })} />}
              <Btn icon="send" title={t('studio.assign')} onPress={() => setAssign(true)} />
              {list.map((q, i) => (
                <Appear key={q.id} i={i}>
                  <Card style={{ gap: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
                      <View style={{ flex: 1, paddingTop: 9 }}><MathText bold color={c.deep}>{`${i + 1}. ${l(q.text)}`}</MathText></View>
                      <IconBtn icon="pencil-outline" label={`${t('studio.edit')} ${i + 1}`} onPress={() => setEdit(q)} />
                      {source === 'ai' && smart && <IconBtn icon="refresh" label={`${t('studio.swap')} ${i + 1}`} onPress={() => swap(i)} />}
                      <IconBtn icon="trash-can-outline" label={`${t('studio.drop')} ${i + 1}`} color={c.bad} onPress={() => setList(list.filter((x) => x.id !== q.id))} />
                    </View>
                    <View style={{ gap: 7 }}>{q.options.map((o, k) => <Option key={k} i={k} text={l(o)} disabled state={k === q.answer ? 'right' : 'dim'} />)}</View>
                    {q.steps && q.steps.length > 1 && <StepList items={q.steps} />}
                    {q.visual && <BoardPicture spec={q.visual} />}
                  </Card>
                </Appear>
              ))}
            </>
          )}
        </Reveal>
      </Cols>
      <Sheet open={!!edit} onClose={() => setEdit(null)} title={t('studio.edit')}>
        {edit && (
          <>
            <Field label={t('studio.qtext')} multiline value={edit.text[lang]} onChangeText={(v) => setEdit({ ...edit, text: { ...edit.text, [lang]: v } })} />
            <Txt v="small" color={c.muted}>{t('studio.qhint')}</Txt>
            {edit.options.map((o, k) => (
              <View key={k} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                <View style={{ flex: 1 }}><Field label={t('studio.option', { x: 'ABCD'[k] })} value={o[lang]} onChangeText={(v) => setEdit({ ...edit, options: edit.options.map((x, n) => (n === k ? { ...x, [lang]: v } : x)) })} /></View>
                <IconBtn size={50} icon={k === edit.answer ? 'check-circle' : 'circle-outline'} color={k === edit.answer ? c.good : c.muted} label={t('studio.answer', { x: 'ABCD'[k] })} onPress={() => setEdit({ ...edit, answer: k })} />
              </View>
            ))}
            <Btn title={t('save')} disabled={!edit.text[lang].trim() || edit.options.some((o) => !o[lang].trim())} onPress={saveEdit} />
          </>
        )}
      </Sheet>
      {assign && <AssignSheet topicId={topic.id} questions={list} teacherId={me.id} onClose={() => setAssign(false)} />}
    </>
  );
}

function AssignSheet({ topicId, questions, teacherId, onClose }: { topicId: string; questions: Draft[]; teacherId: string; onClose: () => void }) {
  const { t, l } = useT();
  const topic = getTopic(topicId)!;
  const [kind, setKind] = useState<'homework' | 'exam'>('homework');
  const [title, setTitle] = useState<string | null>(null);
  const [cid, setCid] = useState('6a');
  const [days, setDays] = useState('3');
  const [minutes, setMinutes] = useState('10');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const cls = classes.find((k) => k.id === cid)!.name;
  const auto = kind === 'homework' ? { tr: `${topic.title.tr} Ödevi`, en: `${topic.title.en} Homework` } : { tr: `${topic.title.tr} Sınavı`, en: `${topic.title.en} Exam` };
  const send = async () => {
    setBusy(true);
    await wait(500);
    const own = title?.trim();
    const a = useStore.getState().createAssignment({
      kind, topicId, classId: cid, teacherId, dueInDays: Number(days), minutes: kind === 'exam' ? Number(minutes) : undefined,
      title: own ? { tr: own, en: own } : auto,
      note: note.trim() ? { tr: note.trim(), en: note.trim() } : undefined,
      questions: questions.map(({ id, topicId: tp, text, options, answer, explain }) => ({ id, topicId: tp, text, options, answer, explain })),
    });
    setBusy(false);
    setSent(a.id);
  };
  return (
    <Sheet open onClose={onClose} title={t('assign.t')}>
      {sent ? (
        <>
          <Notice tone="good" title={t('assign.ok', { cls })} text={t('assign.okText')} />
          <Btn icon="clipboard-text-outline" title={t('assign.see')} onPress={() => { onClose(); router.push(`/teacher/tasks/${sent}`); }} />
          <Btn kind="outline" title={t('done')} onPress={onClose} />
        </>
      ) : (
        <>
          <Labelled label={t('studio.kind')}><Choice value={kind} onChange={setKind} options={[{ id: 'homework', label: t('kind.homework'), icon: 'clipboard-text-outline' }, { id: 'exam', label: t('kind.exam'), icon: 'timer-outline' }]} /></Labelled>
          <Field label={t('assign.title')} value={title ?? l(auto)} onChangeText={setTitle} error={title !== null && !title.trim() ? t('assign.err') : undefined} />
          <Labelled label={t('assign.class')}><ClassPicker value={cid} onChange={setCid} /></Labelled>
          <Labelled label={t('assign.due')}><Choice value={days} onChange={setDays} options={['1', '3', '7'].map((n) => ({ id: n, label: t('assign.days', { n }) }))} /></Labelled>
          {kind === 'exam' && <Labelled label={t('assign.minutes')}><Choice value={minutes} onChange={setMinutes} options={['5', '10', '20'].map((n) => ({ id: n, label: t('minutes', { n }) }))} /></Labelled>}
          <Field label={t('assign.note')} value={note} onChangeText={setNote} multiline />
          <Btn icon="send" loading={busy} disabled={title !== null && !title.trim()} title={t('assign.do', { cls })} onPress={send} />
        </>
      )}
    </Sheet>
  );
}
