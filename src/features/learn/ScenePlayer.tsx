import { useFocusEffect } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';

import { getSubject, type Topic } from '@/content';
import { useT } from '@/i18n';
import { say, stopVoice, useVoice } from '@/services/voice';
import { useStore } from '@/store';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, radius } from '@/theme/tokens';
import { BoardPicture } from '@/ui/Board';
import { IconBtn, Txt } from '@/ui/kit';

/** Animated, narrated lesson: the teacher speaks while the board draws, scene after scene. */
export function ScenePlayer({ topic, onDone, round = radius.l }: { topic: Topic; onDone?: () => void; round?: number }) {
  const { t, l, lang } = useT();
  const rate = useStore((s) => s.rate);
  const teacher = getSubject(topic.subjectId).teacherId;
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const run = useRef(0);
  const caption = useVoice((v) => (v.id?.startsWith(`${teacher}-scene`) ? v.caption : ''));
  const scene = topic.scenes[i];

  const halt = () => {
    run.current++;
    stopVoice();
    setOn(false);
  };
  const play = async (from: number) => {
    const mine = ++run.current;
    setOn(true);
    for (let k = from; k < topic.scenes.length && mine === run.current; k++) {
      setI(k);
      await say(`${teacher}-scene-${topic.id}-${k}`, l(topic.scenes[k].say), lang, teacher, rate);
    }
    if (mine === run.current) {
      setOn(false);
      onDone?.();
    }
  };
  // Leaving the screen or switching language ends the narration.
  useFocusEffect(useCallback(() => () => { run.current++; stopVoice(); setOn(false); }, [lang, topic.id])); // eslint-disable-line react-hooks/exhaustive-deps
  const [seen, setSeen] = useState(lang);
  if (seen !== lang) {
    setSeen(lang);
    setOn(false);
  }
  const step = (d: number) => {
    const k = Math.max(0, Math.min(topic.scenes.length - 1, i + d));
    if (on) void play(k);
    else setI(k);
  };
  return (
    <View style={{ backgroundColor: c.navy, borderRadius: round, overflow: 'hidden' }}>
      <View style={{ padding: 12, paddingBottom: 0 }}>
        <BoardPicture key={`${i}-${on}`} spec={scene.visual} ms={5200} />
        <View style={{ position: 'absolute', right: 4, bottom: -8 }} pointerEvents="none">
          <TeacherLive id={teacher} size={92} bust pointing={on} />
        </View>
      </View>
      <View style={{ minHeight: 74, paddingHorizontal: 18, paddingVertical: 10, justifyContent: 'center' }}>
        <Txt v="h3" color={c.goldBright} style={{ paddingRight: 84 }}>{l(scene.title)}</Txt>
        <Txt color={c.white}>{caption || l(scene.say)}</Txt>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingBottom: 12 }}>
        <IconBtn icon="skip-previous" label={t('scene.prev')} color={c.white} disabled={i === 0} onPress={() => step(-1)} />
        <IconBtn icon={on ? 'pause' : 'play'} label={t(on ? 'scene.pause' : 'scene.play')} size={54} bg={c.goldBright} onPress={() => (on ? halt() : void play(i))} />
        <IconBtn icon="skip-next" label={t('scene.next')} color={c.white} disabled={i === topic.scenes.length - 1} onPress={() => step(1)} />
        <Txt v="small" color={c.onNavySoft} style={{ position: 'absolute', right: 18 }}>{t('scene.n', { i: i + 1, n: topic.scenes.length })}</Txt>
      </View>
    </View>
  );
}
