import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, ScrollView, TextInput, useWindowDimensions, View, type ScrollViewInstance, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getSubject, getTeacher, teachers, type TeacherId } from '@/content';
import { s } from '@/content/build';
import { hasAccess } from '@/domain/packages';
import { Blocks } from '@/features/tutor/Blocks';
import { BoardQuestion } from '@/features/room/BoardQuestion';
import { PhotoSheet } from '@/features/photo/PhotoSheet';
import { Room } from '@/features/room/Room';
import { shotOf, type Shot } from '@/features/room/stage';
import { LessonBar } from '@/features/tutor/LessonBar';
import { useClassroom } from '@/features/tutor/useClassroom';
import { useT, type Key } from '@/i18n';
import { useListen } from '@/services/listen';
import { stopVoice, useVoice } from '@/services/voice';
import { useMe, useStore, visibleTopics } from '@/store';
import { useClock } from '@/teachers/clock';
import { c, font, radius } from '@/theme/tokens';
import { Appear, Btn, Chip, Icon, IconBtn, Row, Sheet, Tag, Tap, Txt, useWide } from '@/ui/kit';
import { dragCloses, useKeyboardUp } from '@/ui/keyboard';
import { LessonVideo } from '@/ui/LessonVideo';
import { goBack } from '@/ui/shell';
import type { VisualSpec } from '@/visuals/types';

/** Older messages stay in history behind a button so long chats open fast. */
const SHOWN = 16;

/** Quick interruptions while the lesson is running. */
const LESSON_CHIPS = [s('Neden böyle yapıyoruz? | Why do we do it this way?'), s('Anlamadım, başka türlü anlatır mısın? | I did not understand, can you explain it differently?'), s('Bana benzer bir soru sor. | Ask me a similar question.')];

type Mode = 'class' | 'video';

/** In a phone browser, touching the conversation puts the keyboard away; in the app `dragCloses` does. */
const webCloses = Platform.OS === 'web' ? ({ onClick: Keyboard.dismiss, onTouchMove: Keyboard.dismiss } as object) : {};

export default function TutorScreen() {
  const p = useLocalSearchParams<{ id: string; topic?: string }>();
  if (!teachers.some((x) => x.id === p.id)) return <Redirect href="/tutor" />;
  return <Tutor key={p.id} id={p.id as TeacherId} topicParam={p.topic} />;
}

function Tutor({ id, topicParam }: { id: TeacherId; topicParam?: string }) {
  const { t, l, lang } = useT();
  const wide = useWide();
  const win = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const me = useMe();
  const teacher = getTeacher(id);
  const voice = useVoice();
  const purchases = useStore((s) => s.purchases);
  const hidden = useStore((s) => s.hiddenTopics);
  const studentId = me?.childId ?? me?.id ?? '';
  const topics = visibleTopics(hidden).filter((x) => teacher.subjects.includes(x.subjectId) && (me?.role !== 'student' || hasAccess(x, purchases, studentId)));
  const room = useClassroom(id, topicParam, topics, me);
  const { messages, topic, ask, answer, speak, state, last } = room;
  const busy = state.phase === 'thinking';
  const [mode, setMode] = useState<Mode>('class');
  const [pinned, setPinned] = useState<{ after: number; spec: VisualSpec } | null>(null);
  const [closed, setFolded] = useState(false);
  const typing = useKeyboardUp();
  /** The board gives its room to the chat while the keyboard is open. */
  const folded = closed || typing;
  const [draft, setDraft] = useState('');
  const [picker, setPicker] = useState(false);
  const [tip, setTip] = useState<Key | null>(null);
  const [older, setOlder] = useState(false);
  const list = useRef<ScrollViewInstance>(null);
  const tops = useRef<Record<string, number>>({});
  const input = useRef<TextInputInstance>(null);
  /** On a phone the film shrinks to a strip and waits, so the answer has the screen; otherwise the classroom answers. */
  const discuss = (q: string) => {
    if (mode === 'video' && !wide) setFolded(true);
    else setMode('class');
    void ask(q);
  };
  const mic = useListen(lang, (text) => discuss(text));
  const { drop, listening } = mic;
  useFocusEffect(useCallback(() => drop, [drop]));
  // The microphone may close without a question: silence, refusal or an error.
  const { silent, listen } = room;
  useEffect(() => {
    if (listening) listen();
    else silent();
  }, [listening, listen, silent]);

  const pin = pinned && pinned.after === messages.length && !room.inLesson ? pinned.spec : null;
  const board = pin ? { spec: pin, from: 0, to: 1 } : room.board;
  const speaking = !!voice.id?.startsWith(`${id}-`);
  const micMsg: Key | null = mic.error ? `tutor.mic.${mic.error}` : tip;

  const visit = useStore((st) => st.visit);
  useEffect(() => {
    if (me?.role === 'student') visit(me.id, topic.id, 'tutor');
  }, [me?.role, me?.id, topic.id, visit]);

  const chips = (state.started && state.phase !== 'offer' ? LESSON_CHIPS : last?.suggestions) ?? [];
  const shown = older ? messages : messages.slice(-SHOWN);
  /** Keep the question on top and its answer right below it, instead of jumping to the end of a long answer. */
  const follow = () => {
    const n = messages.length;
    const anchor = busy ? undefined : messages[n - 2]?.from === 'me' ? messages[n - 2] : messages[n - 1];
    const y = anchor && n > 1 ? tops.current[anchor.id] : undefined;
    if (y === undefined) list.current?.scrollToEnd({ animated: true });
    else list.current?.scrollTo({ y: Math.max(0, y - 10), animated: true });
  };
  const followRef = useRef(follow);
  useEffect(() => {
    followRef.current = follow;
  });

  // New rows are measured a moment after they arrive; then the latest question or answer moves into view.
  const count = messages.length;
  useEffect(() => {
    const h = setTimeout(() => followRef.current(), 160);
    return () => clearTimeout(h);
  }, [count]);

  const [photo, setPhoto] = useState(false);
  const submit = () => {
    if (busy || !draft.trim()) return;
    const q = draft;
    setDraft('');
    setTip(null);
    Keyboard.dismiss();
    discuss(q);
  };
  const talk = () => {
    if (mic.listening) return mic.stop();
    if (!mic.supported) {
      room.pause();
      setTip(Platform.OS === 'web' ? 'tutor.noMic' : 'tutor.dictate');
      input.current?.focus();
      return;
    }
    room.pause();
    setTip(null);
    void mic.start();
  };

  const status = mic.listening ? t('tutor.listening') : busy ? t('tutor.thinking', { name: teacher.name }) : speaking ? t('tutor.speaking') : t('tutor.idle');
  const answering = state.phase === 'answering' || state.phase === 'feedback';
  const shot: Shot = pin ? { kind: 'board' } : shotOf({ phase: state.phase, beat: room.beat, first: state.beat === 0, line: room.line, lines: room.lines.length, spec: board.spec, ok: state.ok, said: answering ? voice.index : 0, saying: voice.total });
  const { question } = room;
  const caption = (speaking ? voice.caption : '').replace(/[{}]/g, '');

  const show = (next: Mode) => {
    room.pause();
    Keyboard.dismiss();
    setFolded(false);
    setMode(next);
  };
  const film = (
    <LessonVideo
      topic={topic}
      round={wide ? radius.l : 0}
      onWatched={() => me?.role === 'student' && useStore.getState().markWatched(me.id, topic.id)}
      mini={!wide && folded ? { onOpen: () => { Keyboard.dismiss(); setFolded(false); } } : undefined}
      hold={typing || busy || mic.listening || speaking}
    />
  );
  const light = <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: mic.listening ? '#F0906F' : busy ? c.goldBright : '#63CDB0' }} />;
  /** Phones: the classroom replaces the header of the app, so the lesson and the chat get its room. */
  const phoneHead = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingTop: inset.top + 2, paddingBottom: 4, paddingLeft: 4, paddingRight: 10 }}>
      <IconBtn icon="arrow-left" label={t('back')} color={c.white} onPress={() => me && goBack(me.role)} />
      <View style={{ flex: 1 }}>
        <Txt v="h3" color={c.white} heading>{teacher.name}</Txt>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          {light}
          <Txt v="small" color={c.onNavySoft} lines={1} style={{ flexShrink: 1 }}>{`${status} · ${t('tutor.demo')}`}</Txt>
        </View>
      </View>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', padding: 3, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.14)' }}>
        {(['class', 'video'] as const).map((k) => (
          <Tap key={`${k}-${k === mode}`} accessibilityRole="tab" accessibilityState={{ selected: k === mode }} label={t(`tutor.${k}`)} onPress={() => show(k)} hitSlop={6} style={{ height: 36, paddingHorizontal: 13, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: k === mode ? c.goldBright : 'transparent' }}>
            <Txt v="label" color={k === mode ? c.deep : c.white}>{t(`tutor.${k}`)}</Txt>
          </Tap>
        ))}
      </View>
    </View>
  );
  const wideHead = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 10 }}>
      <View style={{ flex: 1 }}>
        <Txt v="h1" color={c.white}>{teacher.name}</Txt>
        <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
          {light}
          <Txt v="small" color={c.onNavySoft} lines={1}>{status}</Txt>
        </View>
      </View>
      <Tag text={t('tutor.demo')} tone="gold" />
      <IconBtn icon={mode === 'video' ? 'google-classroom' : 'play-circle-outline'} label={t(mode === 'video' ? 'tutor.class' : 'tutor.video')} color={c.white} onPress={() => show(mode === 'video' ? 'class' : 'video')} />
      <IconBtn icon="account-switch-outline" label={t('tutor.others')} color={c.white} onPress={() => router.replace('/tutor')} />
    </View>
  );
  const talking = !wide && !!caption && mode === 'class';
  const phoneRoom = Math.round(Math.max(130, Math.min(win.width / 1.6, win.height * 0.26)));

  const stage = (
    <View style={[{ backgroundColor: c.navy }, wide && { flex: 1.5 }]}>
      {wide ? wideHead : phoneHead}
      {mode === 'video' && !wide && <View style={folded ? { paddingHorizontal: 12, paddingBottom: 8 } : { width: '100%', maxWidth: (win.height * 0.42 * 16) / 9, alignSelf: 'center' }}>{film}</View>}
      {(wide || (!folded && mode === 'class')) && (
        <View style={wide ? { flex: 1, minHeight: 240, justifyContent: 'center' } : undefined}>
          {mode === 'video'
            ? <View style={{ paddingHorizontal: 24 }}>{film}</View>
            : question && !wide ? <BoardQuestion q={question.q} onPick={(i) => answer(question.id, question.q, i)} onSkip={room.resume} /> : (
              <View style={wide ? { width: '100%', aspectRatio: 1.6, maxHeight: '100%' } : { height: phoneRoom }}>
              <Room teacher={id} shot={shot} board={board} clip={busy || mic.listening ? 'listen' : !speaking ? 'idle' : shot.kind === 'teacher' ? 'talk' : 'point'}>
                {question && (
                  <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', backgroundColor: 'rgba(15,46,74,0.96)' }}>
                    <View style={{ width: '100%', maxWidth: 560, flex: 1 }}><BoardQuestion q={question.q} onPick={(i) => answer(question.id, question.q, i)} onSkip={room.resume} /></View>
                  </View>
                )}
              </Room>
              </View>
            )}
          {wide && mode === 'class' && (
            <View accessibilityLiveRegion="polite" style={{ minHeight: 66, justifyContent: 'center', paddingHorizontal: 24 }}>
              <Txt v="h2" color={c.white} center>{caption}</Txt>
            </View>
          )}
        </View>
      )}
      {(wide || (!typing && !(folded && mode === 'video'))) && (
        <View style={{ paddingHorizontal: wide ? 24 : 12, paddingBottom: wide ? 18 : 8, paddingTop: wide ? 4 : 0, gap: wide ? 8 : 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 46 }}>
            {talking ? (
              <View accessibilityLiveRegion="polite" style={{ flex: 1 }}><Txt color={c.white} lines={2} style={{ lineHeight: 21 }}>{caption}</Txt></View>
            ) : (
              <Tap onPress={() => setPicker(true)} label={`${t('tutor.topic')}: ${l(topic.title)}. ${t('tutor.change')}`} style={{ flex: 1, flexDirection: 'row', gap: 7, alignItems: 'center', height: 46 }}>
                <Icon name="bookmark-outline" size={19} color={c.goldBright} />
                <Txt v="label" color={c.white} lines={1} style={{ flexShrink: 1 }}>{l(topic.title)}</Txt>
                {wide ? <Txt v="label" color={c.goldBright}>{t('tutor.change')}</Txt> : <Icon name="chevron-down" size={19} color={c.goldBright} />}
              </Tap>
            )}
            {!wide && (
              <Tap onPress={() => setFolded(!folded)} label={t(folded ? 'tutor.moreClass' : 'tutor.moreChat')} style={{ flexDirection: 'row', gap: 4, alignItems: 'center', height: 44 }}>
                <Icon name={folded ? 'chevron-double-down' : 'chevron-double-up'} size={19} color={c.goldBright} />
                {!talking && <Txt v="label" color={c.goldBright}>{t(folded ? 'tutor.moreClass' : 'tutor.moreChat')}</Txt>}
              </Tap>
            )}
          </View>
          {mode === 'class' && <LessonBar room={room} />}
        </View>
      )}
    </View>
  );

  const chat = (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <ScrollView {...webCloses} ref={list} {...dragCloses} contentContainerStyle={{ padding: wide ? 24 : 14, gap: 14 }} onContentSizeChange={follow} keyboardShouldPersistTaps="handled">
        {shown.length < messages.length && <Btn small kind="ghost" icon="history" title={t('tutor.older')} onPress={() => setOlder(true)} style={{ alignSelf: 'center' }} />}
        {shown.map((m) => (
          <View key={m.id} onLayout={(e) => { tops.current[m.id] = e.nativeEvent.layout.y; }}>
            {m.from === 'me' ? (
              <View style={{ alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: c.navy, borderRadius: radius.l, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 11 }}>
                <Txt color={c.white}>{m.text}</Txt>
              </View>
            ) : (
              <View style={{ width: '94%', maxWidth: 620, backgroundColor: c.white, borderWidth: 1, borderColor: c.line, borderRadius: radius.l, borderBottomLeftRadius: 5, padding: 15, gap: 8 }}>
                <Blocks blocks={m.blocks ?? []} pick={m.pick} onPick={(b, i) => answer(m.id, b.q, i)} onBoard={(b) => { setPinned({ after: messages.length, spec: b.spec }); setMode('class'); setFolded(false); }} />
                {m.say && (
                  <Tap label={t(voice.id === `${id}-${m.id}` ? 'tutor.stop' : 'tutor.listen')} onPress={() => { if (voice.id === `${id}-${m.id}`) return stopVoice(); room.pause(); speak(m.id, m.say!); }} style={{ flexDirection: 'row', gap: 7, alignItems: 'center', alignSelf: 'flex-start', minHeight: 44 }}>
                    <Icon name={voice.id === `${id}-${m.id}` ? 'stop-circle-outline' : 'volume-high'} size={20} color={c.goldInk} />
                    <Txt v="label" color={c.goldInk}>{t(voice.id === `${id}-${m.id}` ? 'tutor.stop' : 'tutor.listen')}</Txt>
                  </Tap>
                )}
              </View>
            )}
          </View>
        ))}
        {busy && <Thinking name={teacher.name} />}
      </ScrollView>
      <View style={{ borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.white, paddingTop: 9, paddingBottom: wide || typing ? 9 : Math.max(9, inset.bottom), gap: 8 }}>
        {!!chips.length && !busy && (wide || !typing) && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, paddingHorizontal: 14 }}>
            {chips.map((x) => <Chip key={x.en} text={l(x)} onPress={() => discuss(l(x))} />)}
          </ScrollView>
        )}
        {micMsg && (
          <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 16, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Icon name={micMsg === 'tutor.dictate' ? 'microphone-outline' : 'microphone-off'} size={18} color={c.warn} />
            <Txt v="small" color={c.warn} style={{ flex: 1 }}>{t(micMsg)}</Txt>
          </View>
        )}
        {voice.missing && <Txt v="small" color={c.warn} style={{ paddingHorizontal: 16 }}>{t('tutor.noVoice')}</Txt>}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 12 }}>
          {typing && !wide
            ? <IconBtn icon="keyboard-close" label={t('keyboard.close')} onPress={Keyboard.dismiss} size={44} color={c.navy} />
            : <IconBtn icon="camera-outline" label={t('photo.btn')} onPress={() => { room.pause(); setTip(null); setPhoto(true); }} size={44} color={c.navy} disabled={busy || mic.listening} />}
          <IconBtn icon={mic.listening ? 'stop' : 'microphone'} label={t(mic.listening ? 'tutor.micStop' : 'tutor.mic')} onPress={talk} size={48} bg={mic.listening ? c.bad : c.goldBright} color={mic.listening ? c.white : c.deep} />
          <TextInput
            ref={input}
            accessibilityLabel={t('tutor.input')}
            value={mic.listening ? mic.partial : draft}
            editable={!mic.listening}
            onChangeText={setDraft}
            onFocus={room.pause}
            onSubmitEditing={submit}
            returnKeyType="send"
            // On a phone the keyboard covers the classroom, and the answer is given on the board.
            submitBehavior={wide ? 'submit' : 'blurAndSubmit'}
            placeholder={mic.listening ? t('tutor.listening') : t('tutor.placeholder')}
            placeholderTextColor="#6B7C87"
            style={{ flex: 1, minHeight: 48, borderRadius: radius.pill, backgroundColor: c.cream, borderWidth: 1, borderColor: '#C9D3DB', paddingHorizontal: 18, fontFamily: font.regular, fontSize: 16, color: c.ink }}
          />
          <IconBtn icon="send" label={t('send')} onPress={submit} size={48} bg={c.navy} color={c.white} disabled={busy || !draft.trim()} />
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
      {stage}
      {chat}
      <PhotoSheet open={photo} onClose={() => setPhoto(false)} teacher={id} name={teacher.name} onAsk={discuss} />
      <Sheet open={picker} onClose={() => setPicker(false)} title={t('tutor.change')}>
        <View>
          {topics.map((x, i) => (
            <Row key={x.id} last={i === topics.length - 1} title={l(x.title)} sub={l(getSubject(x.subjectId).title)} left={<Icon name={getSubject(x.subjectId).icon} color={getSubject(x.subjectId).color} />} onPress={() => { setPicker(false); setMode('class'); room.open(x.id); }} />
          ))}
        </View>
        {!wide && (
          <Tap onPress={() => { setPicker(false); router.replace('/tutor'); }} label={t('tutor.others')} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44 }}>
            <Icon name="account-switch-outline" size={20} color={c.navy} />
            <Txt v="label" color={c.navy}>{t('tutor.others')}</Txt>
          </Tap>
        )}
        <Tap onPress={() => { setPicker(false); room.open(null); }} label={t('tutor.clear')} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44 }}>
          <Icon name="broom" size={20} color={c.bad} />
          <Txt v="label" color={c.bad}>{t('tutor.clear')}</Txt>
        </Tap>
      </Sheet>
    </View>
  );
}

/** Three drops of the water clock falling one after another. */
function Thinking({ name }: { name: string }) {
  const { t } = useT();
  const time = useClock(20);
  return (
    <Appear style={{ flexDirection: 'row', gap: 12, alignItems: 'center', alignSelf: 'flex-start', backgroundColor: c.white, borderRadius: radius.l, borderWidth: 1, borderColor: c.line, paddingHorizontal: 16, paddingVertical: 12 }}>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {[0, 1, 2].map((i) => {
          const k = (time * 1.3 + i * 0.28) % 1;
          return (
            <View key={i} style={{ transform: [{ translateY: k * k * 9 - 4 }], opacity: 1 - k * 0.7 }}>
              <Icon name="water" size={19} color={c.gold} />
            </View>
          );
        })}
      </View>
      <Txt v="label" color={c.deep}>{t('tutor.thinking', { name })}</Txt>
    </Appear>
  );
}
