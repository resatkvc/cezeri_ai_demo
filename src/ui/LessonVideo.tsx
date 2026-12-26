import { useEvent, useEventListener } from 'expo';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Svg from 'react-native-svg';

import type { Topic } from '@/content';
import { media } from '@/content/media';
import { useT } from '@/i18n';
import { usePlayable } from '@/services/playable';
import { stopVoice } from '@/services/voice';
import { c, radius } from '@/theme/tokens';
import { BOARD, BlueprintBackdrop, Visual } from '@/visuals/Visual';

import { Icon, Notice, Tap } from './kit';

/** Bundled lesson video in the active language. Counts as watched after two thirds. */
export function LessonVideo({ topic, onWatched, round = radius.l }: { topic: Topic; onWatched?: () => void; round?: number }) {
  const { lang } = useT();
  const film = usePlayable(media[topic.id].video[lang]);
  // A new player per language keeps the poster and the sound track in step; it starts with a film that is ready.
  return <Player key={`${topic.id}-${lang}-${film === null}`} film={film} topic={topic} onWatched={onWatched} round={round} />;
}

function Player({ film, topic, onWatched, round }: { film: number | string | null; topic: Topic; onWatched?: () => void; round: number }) {
  const { lang, t } = useT();
  const [started, setStarted] = useState(false);
  const player = useVideoPlayer(film, (p) => {
    p.timeUpdateEventInterval = 1;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (player.duration > 0 && currentTime / player.duration > 0.66) onWatched?.();
  });
  // Another screen may cover this one while it stays mounted; the film must not play on behind it.
  useFocusEffect(useCallback(() => () => {
    try {
      player.pause();
    } catch {
      // the player is already released when the screen is gone for good
    }
  }, [player]));
  if (status === 'error') return <Notice tone="bad" title={t('video.error')} />;
  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: round, overflow: 'hidden', backgroundColor: c.deep }}>
      <VideoView player={player} playsInline style={{ width: '100%', height: '100%' }} nativeControls={started} contentFit="contain" allowsPictureInPicture={false} accessibilityLabel={topic.title[lang]} />
      {!started && (
        <Tap
          label={t(film === null ? 'loading' : 'video.play')}
          disabled={film === null}
          onPress={() => {
            stopVoice();
            setStarted(true);
            player.play();
          }}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: c.navy }}
        >
          <Svg width="100%" height="100%" viewBox={`0 0 ${BOARD.w} ${BOARD.h}`} style={{ position: 'absolute' }}>
            <BlueprintBackdrop w={BOARD.w} h={BOARD.h} />
            <Visual spec={topic.scenes[0].visual} t={1} lang={lang} />
          </Svg>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(6,33,59,0.45)' }}>
            <View style={{ width: 74, height: 74, borderRadius: 37, backgroundColor: c.goldBright, alignItems: 'center', justifyContent: 'center' }}>
              {film === null ? <ActivityIndicator color={c.deep} /> : <Icon name="play" size={40} color={c.deep} />}
            </View>
          </View>
        </Tap>
      )}
    </View>
  );
}
