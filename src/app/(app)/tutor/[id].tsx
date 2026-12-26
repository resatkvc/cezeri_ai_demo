import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { Keyboard, ScrollView, TextInput, View, useWindowDimensions, type ScrollViewInstance, type TextInputInstance } from 'react-native';

import { getSubject, getTeacher, teachers, type TeacherId } from '@/content';
import { hasAccess } from '@/domain/packages';
import { Blocks } from '@/features/tutor/Blocks';
import { useTutor } from '@/features/tutor/useTutor';
import { ScenePlayer } from '@/features/learn/ScenePlayer';
import { useT, type Key } from '@/i18n';
import { useListen } from '@/services/listen';
import { stopVoice, useVoice } from '@/services/voice';
import { useMe, useStore, visibleTopics } from '@/store';
import { TeacherLive, useClock } from '@/teachers/TeacherLive';
import { c, font, radius } from '@/theme/tokens';
import { BoardPicture } from '@/ui/Board';
import { Blueprint } from '@/ui/brand';
import { Appear, Btn, Chip, Icon, IconBtn, Row, Sheet, Tag, Tap, Txt, useWide } from '@/ui/kit';
import { useKeyboardUp } from '@/ui/keyboard';
import { LessonVideo } from '@/ui/LessonVideo';
import type { VisualSpec } from '@/visuals/types';

/** Older messages stay in history behind a button so long chats open fast. */
const SHOWN = 16;

type Mode = 'board' | 'lesson' | 'video';

export default function TutorScreen() {
  const p = useLocalSearchParams<{ id: string; topic?: string }>();
  if (!teachers.some((x) => x.id === p.id)) return <Redirect href="/tutor" />;
  return <Tutor key={p.id} id={p.id as TeacherId} topicParam={p.topic} />;
}

function Tutor({ id, topicParam }: { id: TeacherId; topicParam?: string }) {
  const { t, l, lang } = useT();
  const wide = useWide();
  const short = useWindowDimensions().height < 760;
  const me = useMe();
  const teacher = getTeacher(id);
  const { messages, topicId, busy, ask, answer, clear, speak } = useTutor(id, topicParam);
  const voice = useVoice();
  const purchases = useStore((s) => s.purchases);
  const hidden = useStore((s) => s.hiddenTopics);
  const studentId = me?.childId ?? me?.id ?? '';
  const topics = visibleTopics(hidden).filter((x) => teacher.subjects.includes(x.subjectId) && (me?.role !== 'student' || hasAccess(x, purchases, studentId)));
  const topic = topics.find((x) => x.id === topicId) ?? topics[0];
  const [mode, setMode] = useState<Mode>('board');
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
  const mic = useListen(lang, (text) => void ask(text));
  const { drop } = mic;
  useFocusEffect(useCallback(() => drop, [drop]));

  const last = [...messages].reverse().find((m) => m.from === 'teacher');
  const drawn = last?.blocks?.find((b) => b.t === 'visual');
  const spec = pinned && pinned.after === messages.length ? pinned.spec : drawn?.t === 'visual' ? drawn.spec : topic?.scenes[0].visual;
  const speaking = !!voice.id?.startsWith(`${id}-m`);
  const micMsg: Key | null = mic.error ? `tutor.mic.${mic.error}` : tip;

  const shown = older ? messages : messages.slice(-SHOWN);
  /** Keep the question on top and its answer right below it, instead of jumping to the end of a long answer. */
  const follow = () => {
    const n = messages.length;
    const anchor = busy ? undefined : messages[n - 2]?.from === 'me' ? messages[n - 2] : messages[n - 1];
    const y = anchor && n > 1 ? tops.current[anchor.id] : undefined;
    if (y === undefined) list.current?.scrollToEnd({ animated: true });
    else list.current?.scrollTo({ y: Math.max(0, y - 10), animated: true });
  };

  const submit = () => {
    if (busy || !draft.trim()) return;
    const q = draft;
    setDraft('');
    setTip(null);
    setMode('board');
    void ask(q);
  };
  const talk = () => {
    if (mic.listening) return mic.stop();
    if (!mic.supported) {
      setTip('tutor.noMic');
      input.current?.focus();
      return;
    }
    stopVoice();
    setTip(null);
    void mic.start();
  };

  const status = mic.listening ? t('tutor.listening') : busy ? t('tutor.thinking', { name: teacher.name }) : speaking ? t('tutor.speaking') : t('tutor.idle');
  const size = wide ? 190 : short ? 100 : 116;

  const stage = (
    <Blueprint style={wide ? { flex: 1.05, padding: 24, gap: 14 } : { padding: 12, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Txt v={wide ? 'h1' : 'h2'} color={c.white}>{teacher.name}</Txt>
          <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: mic.listening ? '#F0906F' : busy ? c.goldBright : '#63CDB0' }} />
            <Txt v="small" color={c.onNavySoft}>{status}</Txt>
          </View>
        </View>
        <Tag text={t('tutor.demo')} tone="gold" />
        <IconBtn icon="account-switch-outline" label={t('tutor.others')} color={c.white} onPress={() => router.replace('/tutor')} />
        {!wide && <IconBtn icon={folded ? 'chevron-down' : 'chevron-up'} label={t(folded ? 'tutor.show' : 'tutor.hide')} color={c.white} onPress={() => { Keyboard.dismiss(); setFolded(!folded); }} />}
      </View>
      {(wide || !folded) && (
        <>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {([['board', 'tutor.board', 'draw'], ['lesson', 'tutor.lesson', 'account-voice'], ['video', 'tutor.video', 'play-circle-outline']] as const).map(([m, key, icon]) => (
              <Tap key={m} accessibilityRole="tab" accessibilityState={{ selected: mode === m }} label={t(key)} onPress={() => { stopVoice(); setMode(m); }} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: 40, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: mode === m ? c.goldBright : 'rgba(255,255,255,0.1)' }}>
                <Icon name={icon} size={18} color={mode === m ? c.deep : c.white} />
                <Txt v="label" color={mode === m ? c.deep : c.white}>{t(key)}</Txt>
              </Tap>
            ))}
          </View>
          {mode === 'board' && spec && (
            <View style={wide ? { flex: 1, justifyContent: 'center' } : undefined}>
              <View style={{ backgroundColor: 'rgba(6,33,59,0.55)', borderRadius: radius.l, borderWidth: 1, borderColor: c.navyLine, marginRight: size * (wide ? 0.78 : 0.74) }}>
                <BoardPicture key={JSON.stringify(spec)} spec={spec} bare ms={4200} />
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', right: wide ? -8 : -10, bottom: wide ? '14%' : -8 }}>
                <TeacherLive id={id} size={size} pointing={speaking} mood={busy ? 'think' : mic.listening ? 'listen' : 'idle'} />
              </View>
            </View>
          )}
          {mode === 'lesson' && topic && <ScenePlayer key={topic.id} topic={topic} />}
          {mode === 'video' && topic && <LessonVideo topic={topic} onWatched={() => me?.role === 'student' && useStore.getState().markWatched(me.id, topic.id)} />}
          {mode === 'board' && wide && (
            <View accessibilityLiveRegion="polite" style={{ minHeight: 48, justifyContent: 'center', backgroundColor: 'rgba(6,33,59,0.7)', borderRadius: radius.m, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Txt v="small" color={c.white} center lines={3}>{(speaking ? voice.caption : '').replace(/[{}]/g, '') || t('tutor.demoText')}</Txt>
            </View>
          )}
        </>
      )}
      {!wide && speaking && mode === 'board' && !folded ? (
        <View accessibilityLiveRegion="polite" style={{ height: 46, justifyContent: 'center' }}>
          <Txt v="small" color={c.white} lines={2}>{voice.caption.replace(/[{}]/g, '')}</Txt>
        </View>
      ) : topic && (
        <Tap onPress={() => setPicker(true)} label={`${t('tutor.topic')}: ${l(topic.title)}. ${t('tutor.change')}`} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', height: 46 }}>
          <Icon name="bookmark-outline" size={19} color={c.goldBright} />
          <Txt v="label" color={c.white} lines={1} style={{ flexShrink: 1 }}>{l(topic.title)}</Txt>
          <Txt v="label" color={c.goldBright}>{t('tutor.change')}</Txt>
        </Tap>
      )}
    </Blueprint>
  );

  const chat = (
    <View style={{ flex: 1, backgroundColor: c.cream }}>
      <ScrollView ref={list} contentContainerStyle={{ padding: wide ? 24 : 14, gap: 14 }} onContentSizeChange={follow} keyboardShouldPersistTaps="handled">
        {shown.length < messages.length && <Btn small kind="ghost" icon="history" title={t('tutor.older')} onPress={() => setOlder(true)} style={{ alignSelf: 'center' }} />}
        {shown.map((m) => (
          <View key={m.id} onLayout={(e) => { tops.current[m.id] = e.nativeEvent.layout.y; }}>
            {m.from === 'me' ? (
              <View style={{ alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: c.navy, borderRadius: radius.l, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 11 }}>
                <Txt color={c.white}>{m.text}</Txt>
              </View>
            ) : (
              <View style={{ width: '94%', maxWidth: 620, backgroundColor: c.white, borderWidth: 1, borderColor: c.line, borderRadius: radius.l, borderBottomLeftRadius: 5, padding: 15, gap: 8 }}>
                <Blocks blocks={m.blocks ?? []} pick={m.pick} onPick={(b, i) => answer(m.id, b.q, i)} onBoard={(b) => { setPinned({ after: messages.length, spec: b.spec }); setMode('board'); setFolded(false); }} />
                {m.say && (
                  <Tap label={t(voice.id === `${id}-${m.id}` ? 'tutor.stop' : 'tutor.listen')} onPress={() => (voice.id === `${id}-${m.id}` ? stopVoice() : speak(m.id, m.say!, true))} style={{ flexDirection: 'row', gap: 7, alignItems: 'center', alignSelf: 'flex-start', minHeight: 44 }}>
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
      <View style={{ borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.white, paddingVertical: 9, gap: 8 }}>
        {!!last?.suggestions?.length && !busy && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, paddingHorizontal: 14 }}>
            {last.suggestions.map((x) => <Chip key={x.en} text={l(x)} onPress={() => { setMode('board'); void ask(l(x)); }} />)}
          </ScrollView>
        )}
        {micMsg && (
          <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 16, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Icon name="microphone-off" size={18} color={c.warn} />
            <Txt v="small" color={c.warn} style={{ flex: 1 }}>{t(micMsg)}</Txt>
          </View>
        )}
        {voice.missing && <Txt v="small" color={c.warn} style={{ paddingHorizontal: 16 }}>{t('tutor.noVoice')}</Txt>}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 12 }}>
          <IconBtn icon={mic.listening ? 'stop' : 'microphone'} label={t(mic.listening ? 'tutor.micStop' : 'tutor.mic')} onPress={talk} size={48} bg={mic.listening ? c.bad : c.goldBright} color={mic.listening ? c.white : c.deep} />
          <TextInput
            ref={input}
            accessibilityLabel={t('tutor.input')}
            value={mic.listening ? mic.partial : draft}
            editable={!mic.listening}
            onChangeText={setDraft}
            onSubmitEditing={submit}
            returnKeyType="send"
            submitBehavior="submit"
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
      <Sheet open={picker} onClose={() => setPicker(false)} title={t('tutor.change')}>
        <View>
          {topics.map((x, i) => (
            <Row key={x.id} last={i === topics.length - 1} title={l(x.title)} sub={l(getSubject(x.subjectId).title)} left={<Icon name={getSubject(x.subjectId).icon} color={getSubject(x.subjectId).color} />} onPress={() => { setPicker(false); void ask(lang === 'tr' ? `${x.title.tr} konusunu anlat` : `Explain ${x.title.en}`); }} />
          ))}
        </View>
        <Tap onPress={() => { setPicker(false); clear(); }} label={t('tutor.clear')} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44 }}>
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
