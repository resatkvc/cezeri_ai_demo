import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';

import { type L, type TeacherId, type Topic } from '@/content';
import { today } from '@/domain/analytics';
import { lesson, newLesson } from '@/domain/lesson';
import { sentences } from '@/domain/speech';
import { useT } from '@/i18n';
import type { GenQuestion } from '@/services/ai/generator';
import { buildLesson, LESSON_SEEDS } from '@/services/ai/lesson';
import { judge, think, welcome } from '@/services/ai/tutor';
import type { Reply } from '@/services/ai/types';
import { wait } from '@/services/mockApi';
import { say, stopVoice } from '@/services/voice';
import { uid, useStore, type ChatMessage } from '@/store';
import type { User } from '@/domain/types';
import type { VisualSpec } from '@/visuals/types';

const EMPTY: ChatMessage[] = [];
/** What the board shows and which part of the drawing belongs to the current sentence. */
export type BoardState = { spec?: VisualSpec; from: number; to: number };

/**
 * One classroom: the lesson, the questions that interrupt it and the conversation log.
 * The reply source is `think`; a remote model can take its place here.
 */
export function useClassroom(id: TeacherId, topicParam: string | undefined, topics: Topic[], me: User | null) {
  const { l, lang } = useT();
  const chat = useStore((st) => st.chats[id]);
  const rate = useStore((st) => st.rate);
  const autoSpeak = useStore((st) => st.autoSpeak);
  const messages = chat?.messages ?? EMPTY;
  const [st, send] = useReducer(lesson, newLesson);
  const [locked, setLocked] = useState<string | null>(null);
  const [seed, setSeed] = useState(() => Date.now() % LESSON_SEEDS);
  const wanted = locked ?? chat?.topicId ?? topicParam;
  const topic = topics.find((x) => x.id === wanted) ?? topics[0];
  const student = me?.role === 'student' ? me.id : null;
  const key = `${me?.id}:${topic.id}`;
  const saved = useStore((x) => x.lessons[key] ?? 0);
  const first = me?.name.split(' ')[0] ?? '';
  const beats = useMemo(() => buildLesson(topic, first, seed), [topic, first, seed]);
  const beat = beats[Math.min(st.beat, beats.length - 1)];
  const lines = useMemo(() => sentences(l(beat.say)), [beat, l]);
  const alive = useRef(true);
  /** Questions of this lesson the student has answered. */
  const given = useRef<{ q: GenQuestion; pick: number }[]>([]);
  const last = [...messages].reverse().find((m) => m.from === 'teacher');

  const push = useCallback((r: Reply): ChatMessage => {
    const msg: ChatMessage = { id: uid('m'), from: 'teacher', blocks: r.blocks, say: r.say, suggestions: r.suggestions, topicId: r.topicId, at: Date.now() };
    const q = r.blocks.find((b) => b.t === 'quiz');
    useStore.getState().patchChat(id, (c) => ({
      messages: [...c.messages, msg].slice(-80),
      topicId: r.topicId ?? c.topicId,
      simplerCount: r.intent === 'simpler' ? c.simplerCount + 1 : r.topicId !== c.topicId ? 0 : c.simplerCount,
      lastQuestion: q && q.t === 'quiz' ? q.q : r.intent === 'define' || r.intent === 'solve' ? undefined : c.lastQuestion,
    }));
    return msg;
  }, [id]);

  // Greet on the first visit, and again when opened for another topic.
  const empty = messages.length === 0;
  useEffect(() => {
    const cur = useStore.getState().chats[id];
    if (!cur?.messages.length || (topicParam && cur.topicId !== topicParam)) push(welcome(id, topicParam));
  }, [id, topicParam, push, empty]);

  // The lesson speaks one sentence at a time; the place moves only after a sentence was heard to its end.
  const teaching = st.phase === 'teaching';
  const line = Math.min(st.line, lines.length - 1);
  useEffect(() => {
    if (!teaching) return;
    let off = false;
    void (async () => {
      const ended = await say(`${id}-lesson`, lines[line], lang, id, rate);
      if (!ended || off) return;
      await wait(line + 1 < lines.length ? 180 : 600);
      if (off) return;
      const q = line + 1 >= lines.length ? beat.ask : undefined;
      const ask = q && push({ intent: 'check', topicId: topic.id, blocks: [{ t: 'quiz', q }], say: q.text, suggestions: [] }).id;
      send({ t: 'line', lines: lines.length, beats: beats.length, ask });
    })();
    return () => {
      off = true;
      stopVoice();
    };
  }, [teaching, st.beat, line, lines, lang, id, rate, beat, beats.length, push, topic.id]);

  // Answers and feedback are spoken too; what follows depends on whether they end with a question.
  const replying = st.phase === 'answering' || st.phase === 'feedback';
  const replyId = replying ? last?.id : undefined;
  useEffect(() => {
    if (!replyId) return;
    const m = useStore.getState().chats[id]?.messages.find((x) => x.id === replyId);
    let off = false;
    void (async () => {
      const ended = autoSpeak && m?.say ? await say(`${id}-${replyId}`, l(m.say), lang, id, rate) : (await wait(1800), true);
      if (!ended || off) return;
      send({ t: 'said', beats: beats.length, ask: m?.blocks?.some((b) => b.t === 'quiz') ? replyId : undefined });
    })();
    return () => {
      off = true;
      stopVoice();
    };
  }, [replyId, id, lang, rate, autoSpeak, beats.length, l]);

  // Remember the place for the next visit; a finished lesson counts as watched.
  const { phase, started, beat: at } = st;
  useEffect(() => {
    if (!started) return;
    const store = useStore.getState();
    store.saveLesson(key, phase === 'done' ? null : at);
    if (phase !== 'done' || !student) return;
    store.markWatched(student, topic.id);
    store.togglePlan(today(), `v-${topic.id}`, true);
    // One question says little; two or more count as a result for the teacher and the family.
    const mine = given.current.filter((x) => x.q.topicId === topic.id);
    given.current = [];
    if (mine.length < 2) return;
    store.submitQuiz({ studentId: student, topicId: topic.id, questions: mine.map((x) => x.q), picks: mine.map((x) => x.pick), title: { tr: `${topic.title.tr}: ders soruları`, en: `${topic.title.en}: lesson questions` } });
  }, [started, phase, at, key, student, topic]);

  // Another screen may cover this one while it stays mounted.
  useFocusEffect(useCallback(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopVoice();
      send({ t: 'leave' });
    };
  }, []));

  const ask = useCallback(async (text: string) => {
    const q = text.trim();
    if (!q) return;
    stopVoice();
    send({ t: 'ask' });
    const store = useStore.getState();
    store.patchChat(id, (c) => ({ ...c, messages: [...c.messages, { id: uid('m'), from: 'me', text: q, at: Date.now() }] }));
    store.countAi('tutor');
    await wait(850 + Math.random() * 500);
    const c = useStore.getState().chats[id];
    push(think(q, { teacherId: id, topicId: c?.topicId, lastQuestion: c?.lastQuestion, simplerCount: c?.simplerCount ?? 0, seed: Date.now() % 100_000 }));
    send({ t: 'reply' });
    // A reply that arrives after the student has left is stored but not spoken.
    if (!alive.current) send({ t: 'leave' });
  }, [id, push]);

  const answer = useCallback((msgId: string, q: GenQuestion, pick: number) => {
    stopVoice();
    useStore.getState().patchChat(id, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, pick } : m)) }));
    given.current.push({ q, pick });
    push(judge(q, pick));
    send({ t: 'pick', id: msgId, ok: pick === q.answer });
  }, [id, push]);

  /** Follow-up questions after a detour belong to the lesson again. */
  const context = useCallback(() => useStore.getState().patchChat(id, (c) => ({ ...c, topicId: topic.id, simplerCount: 0 })), [id, topic.id]);
  const start = useCallback((from = 0) => {
    stopVoice();
    context();
    setLocked(topic.id);
    given.current = [];
    send({ t: 'start', beat: Math.min(from, beats.length - 1) });
  }, [beats.length, context, topic.id]);
  const resume = useCallback(() => {
    stopVoice();
    if (!st.started) return start(saved);
    context();
    send({ t: 'resume', beats: beats.length });
  }, [beats.length, context, saved, st.started, start]);
  const seek = useCallback((d: number) => {
    stopVoice();
    context();
    setLocked(topic.id);
    send({ t: 'seek', beat: Math.max(0, Math.min(beats.length - 1, (st.started ? st.beat : saved) + d)) });
  }, [beats.length, context, saved, st.beat, st.started, topic.id]);
  /** Switches the classroom to another topic, or back to an empty board after clearing the chat. */
  const open = useCallback((topicId: string | null) => {
    stopVoice();
    setLocked(null);
    setSeed((x) => (x + 1) % LESSON_SEEDS);
    send({ t: 'reset' });
    if (topicId) push(welcome(id, topicId));
    else useStore.getState().clearChat(id);
  }, [id, push]);

  const speak = useCallback((msgId: string, x: L) => void say(`${id}-${msgId}`, l(x), lang, id, rate), [id, l, lang, rate]);

  const drawn = last?.blocks?.find((b) => b.t === 'visual');
  const inLesson = teaching || st.phase === 'paused' || st.phase === 'done' || (st.phase === 'checking' && st.own) || (st.phase === 'listening' && st.started);
  // A question keeps the picture of the part before it.
  const shown = beat.visual ? beat : beats[Math.max(0, st.beat - 1)];
  const upTo = (k: number) => (shown.from ?? 0) + ((shown.to ?? 1) - (shown.from ?? 0)) * (shown === beat ? k / lines.length : 1);
  const board: BoardState = inLesson
    ? { spec: shown.visual, from: upTo(teaching || st.phase === 'paused' ? line : lines.length), to: upTo(st.phase === 'paused' ? line : teaching ? line + 1 : lines.length) }
    : { spec: drawn?.t === 'visual' ? drawn.spec : shown.visual, from: 0, to: 1 };
  const asked = st.phase === 'checking' ? messages.find((m) => m.id === st.ask)?.blocks?.find((b) => b.t === 'quiz') : undefined;
  const question = asked?.t === 'quiz' && st.ask ? { id: st.ask, q: asked.q } : null;

  return { messages, topic, state: st, beat, beats, line, lines, saved, last, board, question, inLesson, ask, answer, start, resume, seek, open, speak, pause: useCallback(() => send({ t: 'pause' }), []), listen: useCallback(() => { stopVoice(); send({ t: 'listen' }); }, []), silent: useCallback(() => send({ t: 'silent' }), []) };
}
