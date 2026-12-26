import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { L, TeacherId } from '@/content';
import { translator } from '@/i18n';
import { judge, think, welcome } from '@/services/ai/tutor';
import type { GenQuestion } from '@/services/ai/generator';
import type { Reply } from '@/services/ai/types';
import { wait } from '@/services/mockApi';
import { say, stopVoice } from '@/services/voice';
import { uid, useStore, type ChatMessage } from '@/store';

const EMPTY: ChatMessage[] = [];

/** Conversation state and side effects for one teacher. The reply source is `think`; a remote model can take its place here. */
export function useTutor(id: TeacherId, topicParam?: string) {
  const chat = useStore((s) => s.chats[id]);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  const messages = chat?.messages ?? EMPTY;

  const speak = useCallback((msgId: string, x: L, force = false) => {
    const s = useStore.getState();
    if (force || s.autoSpeak) void say(`${id}-${msgId}`, translator(s.lang).l(x), s.lang, id, s.rate);
  }, [id]);

  const push = useCallback((r: Reply, aloud: boolean) => {
    const msg: ChatMessage = { id: uid('m'), from: 'teacher', blocks: r.blocks, say: r.say, suggestions: r.suggestions, topicId: r.topicId, at: Date.now() };
    const q = r.blocks.find((b) => b.t === 'quiz');
    useStore.getState().patchChat(id, (c) => ({
      messages: [...c.messages, msg].slice(-80),
      topicId: r.topicId ?? c.topicId,
      simplerCount: r.intent === 'simpler' ? c.simplerCount + 1 : r.topicId !== c.topicId ? 0 : c.simplerCount,
      lastQuestion: q && q.t === 'quiz' ? q.q : r.intent === 'define' || r.intent === 'solve' ? undefined : c.lastQuestion,
    }));
    if (aloud) speak(msg.id, r.say);
  }, [id, speak]);

  // A reply that arrives after the student has left is stored but not spoken.
  useFocusEffect(useCallback(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopVoice();
    };
  }, []));

  // Greet on the first visit, and again when opened for another topic.
  useEffect(() => {
    const cur = useStore.getState().chats[id];
    if (!cur?.messages.length || (topicParam && cur.topicId !== topicParam)) push(welcome(id, topicParam), true);
  }, [id, topicParam, push, messages.length === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const ask = useCallback(async (text: string) => {
    const q = text.trim();
    if (!q) return;
    stopVoice();
    const st = useStore.getState();
    st.patchChat(id, (c) => ({ ...c, messages: [...c.messages, { id: uid('m'), from: 'me', text: q, at: Date.now() }] }));
    st.countAi('tutor');
    setBusy(true);
    await wait(850 + Math.random() * 500);
    const c = useStore.getState().chats[id];
    const reply = think(q, { teacherId: id, topicId: c?.topicId, lastQuestion: c?.lastQuestion, simplerCount: c?.simplerCount ?? 0, seed: Date.now() % 100_000 });
    push(reply, alive.current);
    setBusy(false);
  }, [id, push]);

  const answer = useCallback((msgId: string, q: GenQuestion, pick: number) => {
    stopVoice();
    useStore.getState().patchChat(id, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, pick } : m)) }));
    push(judge(q, pick), true);
  }, [id, push]);

  const clear = useCallback(() => {
    stopVoice();
    useStore.getState().clearChat(id);
  }, [id]);

  return { messages, topicId: chat?.topicId ?? topicParam, busy, ask, answer, clear, speak };
}
