import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { useT } from '@/i18n';
import { s } from '@/content/build';
import { c, radius } from '@/theme/tokens';
import { Btn, IconBtn, Txt } from '@/ui/kit';

import type { useClassroom } from './useClassroom';

const OTHER = s('Anlamadım, başka türlü anlatır mısın? | I did not understand, can you explain it differently?');

/** The way through the lesson: start, pause, parts, and what to do after a question. */
export function LessonBar({ room }: { room: ReturnType<typeof useClassroom> }) {
  const { t, l } = useT();
  const { state, beats, beat, saved } = room;
  const { phase } = state;
  if (phase === 'done')
    return (
      <View accessibilityLiveRegion="polite" style={{ gap: 10 }}>
        <Txt v="h3" color={c.goldBright}>{t('class.done')}</Txt>
        {state.asked > 0 && <Txt color={c.white}>{t('class.score', { n: state.asked, r: state.right })}</Txt>}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Btn small icon="pencil-outline" title={t('class.quiz')} onPress={() => router.push(`/quiz/${room.topic.id}`)} />
          <Btn small kind="onNavy" icon="restart" title={t('class.restart')} onPress={() => room.start(0)} />
        </View>
      </View>
    );
  if (!state.started && (phase === 'ready' || phase === 'offer'))
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Btn icon="play" title={t(saved > 0 ? 'class.continue' : 'class.start')} onPress={() => room.start(saved)} />
        {saved > 0 && <Btn kind="onNavy" title={t('class.restart')} onPress={() => room.start(0)} />}
      </View>
    );
  if (!state.started) return null;
  const i = state.beat + 1;
  return (
    <View style={{ gap: 9 }}>
      {phase === 'offer' && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Btn small icon="play" title={t('class.gotIt')} onPress={room.resume} />
          <Btn small kind="onNavy" title={t('class.other')} onPress={() => void room.ask(l(OTHER))} />
        </View>
      )}
      {phase === 'checking' && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Txt color={c.white} style={{ flexShrink: 1 }}>{t('class.answer')}</Txt>
          <Btn small kind="onNavy" title={t('class.skip')} onPress={room.resume} />
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <IconBtn icon="skip-previous" label={t('class.prev')} color={c.white} disabled={state.beat === 0} onPress={() => room.seek(-1)} />
        {phase === 'teaching'
          ? <IconBtn icon="pause" label={t('class.pause')} bg={c.goldBright} onPress={room.pause} />
          : <IconBtn icon="play" label={t('class.play')} bg={c.goldBright} disabled={phase === 'thinking' || phase === 'listening'} onPress={room.resume} />}
        <IconBtn icon="skip-next" label={t('class.next')} color={c.white} disabled={i >= beats.length} onPress={() => room.seek(1)} />
        <View accessible accessibilityLabel={`${t('class.n', { i, n: beats.length })}: ${l(beat.title)}`} style={{ flex: 1, gap: 6, paddingLeft: 6 }}>
          <Txt v="label" color={c.white} lines={1}>{l(beat.title)}</Txt>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {beats.map((b, k) => <View key={k} style={{ flex: 1, height: 5, borderRadius: radius.pill, backgroundColor: k < state.beat ? c.goldBright : k === state.beat ? c.white : c.navyLine }} />)}
          </View>
        </View>
      </View>
    </View>
  );
}
