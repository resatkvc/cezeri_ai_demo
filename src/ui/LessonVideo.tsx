import { useEvent, useEventListener } from 'expo';
import { VideoView, useVideoPlayer, type VideoPlayer } from 'expo-video';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';

import type { Topic } from '@/content';
import { media } from '@/content/media';
import { useT } from '@/i18n';
import { usePlayable } from '@/services/playable';
import { stopVoice } from '@/services/voice';
import { c, font, radius } from '@/theme/tokens';
import { BOARD, BlueprintBackdrop, Visual } from '@/visuals/Visual';

import { Icon, IconBtn, Notice, Tap, Txt } from './kit';

const SPEEDS = [1, 1.25, 1.5, 0.75];
const SKIP = 10;
/** The controls leave the picture free after a moment. */
const HIDE_MS = 3200;
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** The player is an object of the device: its place, speed and sound are set on it directly. */
const tune = (p: VideoPlayer, x: Partial<Pick<VideoPlayer, 'currentTime' | 'playbackRate' | 'muted'>>) => void Object.assign(p, x);

type Props = {
  topic: Topic;
  onWatched?: () => void;
  round?: number;
  /** A strip with a small picture: the film keeps its place while the chat has the screen. Tap the picture to open it again. */
  mini?: { onOpen: () => void };
  /** Something else needs the student's attention; the film waits. */
  hold?: boolean;
};

/** Bundled lesson video in the active language. Counts as watched after two thirds. */
export function LessonVideo(p: Props) {
  const { lang } = useT();
  const film = usePlayable(media[p.topic.id].video[lang]);
  // A new player per language keeps the poster and the sound track in step; it starts with a film that is ready.
  return <Player key={`${p.topic.id}-${lang}-${film === null}`} film={film} {...p} />;
}

function Player({ film, topic, onWatched, round = radius.l, mini, hold }: Props & { film: number | string | null }) {
  const { lang, t } = useT();
  const [started, setStarted] = useState(false);
  const [big, setBig] = useState(false);
  const [bar, setBar] = useState(true);
  const [touch, setTouch] = useState(0);
  const [at, setAt] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [mute, setMute] = useState(false);
  const view = useRef<VideoView>(null);
  const player = useVideoPlayer(film, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const total = player.duration > 0 ? player.duration : 0;
  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    setAt(currentTime);
    if (player.duration > 0 && currentTime / player.duration > 0.66) onWatched?.();
  });
  const rest = useCallback(() => {
    try {
      player.pause();
    } catch {
      // the player is already released when the screen is gone for good
    }
  }, [player]);
  // Another screen may cover this one while it stays mounted; the film must not play on behind it.
  useFocusEffect(useCallback(() => rest, [rest]));
  useEffect(() => {
    if (hold) rest();
  }, [hold, rest]);
  useEffect(() => {
    if (!isPlaying || !bar) return;
    const h = setTimeout(() => setBar(false), HIDE_MS);
    return () => clearTimeout(h);
  }, [isPlaying, bar, touch]);

  if (status === 'error') return <Notice tone="bad" title={t('video.error')} />;
  const play = () => {
    stopVoice();
    setStarted(true);
    setTouch((x) => x + 1);
    if (total && at >= total - 0.4) tune(player, { currentTime: 0 });
    player.play();
  };
  const toggle = () => (isPlaying ? rest() : play());
  const jump = (to: number) => {
    const next = Math.max(0, Math.min(total, to));
    tune(player, { currentTime: next });
    setAt(next);
    setTouch((x) => x + 1);
  };
  const faster = () => {
    const k = (speed + 1) % SPEEDS.length;
    tune(player, { playbackRate: SPEEDS[k] });
    setSpeed(k);
    setTouch((x) => x + 1);
  };
  const quiet = () => {
    tune(player, { muted: !mute });
    setMute(!mute);
    setTouch((x) => x + 1);
  };
  const shown = started && !mini && (bar || !isPlaying);

  // One tree for both sizes: the player keeps its place when the picture shrinks.
  return (
    <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={[{ aspectRatio: 16 / 9, overflow: 'hidden', backgroundColor: c.deep }, mini ? { height: 64, borderRadius: radius.s } : { width: '100%', borderRadius: round }]}>
        <VideoView
          ref={view}
          player={player}
          playsInline
          style={{ width: '100%', height: '100%' }}
          nativeControls={big}
          onFullscreenEnter={() => setBig(true)}
          onFullscreenExit={() => setBig(false)}
          contentFit="contain"
          allowsPictureInPicture={false}
          accessibilityLabel={topic.title[lang]}
        />
        {!started && (
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.navy }]}>
            <Svg width="100%" height="100%" viewBox={`0 0 ${BOARD.w} ${BOARD.h}`}>
              <BlueprintBackdrop w={BOARD.w} h={BOARD.h} />
              <Visual spec={topic.scenes[0].visual} t={1} lang={lang} />
            </Svg>
          </View>
        )}
        {mini ? (
          <Tap label={t('video.open')} onPress={mini.onOpen} style={StyleSheet.absoluteFill}>{null}</Tap>
        ) : !started ? (
          <Tap label={t(film === null ? 'loading' : 'video.play')} disabled={film === null} onPress={play} style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: 'rgba(6,33,59,0.45)' }]}>
            <View style={[styles.center, { width: 74, height: 74, borderRadius: 37, backgroundColor: c.goldBright }]}>
              {film === null ? <ActivityIndicator color={c.deep} /> : <Icon name="play" size={40} color={c.deep} />}
            </View>
          </Tap>
        ) : (
          <Pressable accessibilityLabel={t(shown ? 'video.hideBar' : 'video.showBar')} onPress={() => { setBar(!shown); setTouch((x) => x + 1); }} style={StyleSheet.absoluteFill} />
        )}
        {shown && (
          <>
            <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.center, { flexDirection: 'row', gap: 22, paddingBottom: 44 }]}>
              <IconBtn icon="rewind-10" label={t('video.back', { n: SKIP })} size={48} bg="rgba(6,33,59,0.72)" color={c.white} onPress={() => jump(at - SKIP)} />
              <IconBtn icon={isPlaying ? 'pause' : 'play'} label={t(isPlaying ? 'video.pause' : 'video.play')} size={62} bg={c.goldBright} onPress={toggle} />
              <IconBtn icon="fast-forward-10" label={t('video.forward', { n: SKIP })} size={48} bg="rgba(6,33,59,0.72)" color={c.white} onPress={() => jump(at + SKIP)} />
            </View>
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, backgroundColor: 'rgba(6,33,59,0.82)' }}>
              <Text style={styles.time}>{clock(at)}</Text>
              <Scrub at={at} total={total} onSeek={jump} />
              <Text style={styles.time}>{clock(total)}</Text>
              <Tap label={`${t('video.speed')}: ${SPEEDS[speed]}x`} onPress={faster} style={[styles.center, { minWidth: 48, height: 44 }]}>
                <Text style={[styles.time, { color: c.goldBright }]}>{`${SPEEDS[speed]}x`}</Text>
              </Tap>
              <IconBtn icon={mute ? 'volume-off' : 'volume-high'} label={t(mute ? 'video.sound' : 'video.mute')} size={40} color={c.white} onPress={quiet} />
              <IconBtn icon="fullscreen" label={t('video.full')} size={44} color={c.white} onPress={() => void view.current?.enterFullscreen().catch(() => undefined)} />
            </View>
          </>
        )}
      </View>
      {mini && (
        <>
          <Tap onPress={mini.onOpen} label={t('video.open')} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}>
            <Txt v="label" color={c.white} lines={1}>{topic.title[lang]}</Txt>
            <Txt v="small" color={c.onNavySoft}>{started ? `${clock(at)} / ${clock(total)}` : t('tutor.video')}</Txt>
          </Tap>
          <IconBtn icon={isPlaying ? 'pause' : 'play'} label={t(isPlaying ? 'video.pause' : 'video.play')} size={48} bg={c.goldBright} disabled={film === null} onPress={toggle} />
        </>
      )}
    </View>
  );
}

/** The time line: tap or drag to move through the film. */
function Scrub({ at, total, onSeek }: { at: number; total: number; onSeek: (s: number) => void }) {
  const { t } = useT();
  const [w, setW] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const share = drag ?? (total ? at / total : 0);
  const of = (x: number) => (w ? Math.max(0, Math.min(1, x / w)) : 0);
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t('video.line')}
      accessibilityValue={{ min: 0, max: Math.round(total), now: Math.round(at), text: `${clock(at)} / ${clock(total)}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onSeek(at + (e.nativeEvent.actionName === 'increment' ? SKIP : -SKIP))}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => setDrag(of(e.nativeEvent.locationX))}
      onResponderMove={(e) => setDrag(of(e.nativeEvent.locationX))}
      onResponderRelease={(e) => { setDrag(null); onSeek(of(e.nativeEvent.locationX) * total); }}
      onResponderTerminate={() => setDrag(null)}
      style={{ flex: 1, height: 44, justifyContent: 'center', marginHorizontal: 10 }}
    >
      <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.32)' }}>
        <View style={{ width: `${share * 100}%`, height: 4, borderRadius: 2, backgroundColor: c.goldBright }} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: share * w - 7, width: 14, height: 14, borderRadius: 7, backgroundColor: c.goldBright }} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  time: { fontFamily: font.semi, fontSize: 13, color: c.white, fontVariant: ['tabular-nums'] },
});
