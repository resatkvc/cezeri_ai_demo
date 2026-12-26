import React, { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import type { TeacherId } from '@/content';
import { useT } from '@/i18n';
import type { Mood } from '@/teachers/TeacherFigure';
import { TeacherLive, figureWidth } from '@/teachers/TeacherLive';
import { c } from '@/theme/tokens';
import { LiveBoard } from '@/ui/Board';
import { Tap } from '@/ui/kit';
import type { VisualSpec } from '@/visuals/types';

import { LECTERN, SCREEN, SPOT, WORLD, camera, type Shot } from './stage';

const PICTURE: Record<TeacherId, number> = {
  mizan: require('../../../assets/classroom/mizan.jpg'),
  damla: require('../../../assets/classroom/damla.jpg'),
  divit: require('../../../assets/classroom/divit.jpg'),
  echo: require('../../../assets/classroom/echo.jpg'),
};

type Props = { teacher: TeacherId; shot: Shot; board: { spec?: VisualSpec; from: number; to: number }; pointing: boolean; mood: Mood; children?: React.ReactNode };

/** The smart classroom: one picture, a live board and the teacher, filmed by a moving camera. Tap to look at the board or back at the class. */
export function Room({ teacher, shot, board, pointing, mood, children }: Props) {
  const { t } = useT();
  const still = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  // A tap overrules the director until the next change of shot.
  const auto = JSON.stringify(shot);
  const [mine, setMine] = useState<{ over: string; kind: 'board' | 'wide' } | null>(null);
  const now: Shot = mine?.over === auto ? { kind: mine.kind } : shot;
  const close = now.kind === 'board' || now.kind === 'zoom';

  // Laid out at the size of the board shot, so drawings are sharp there and only scaled for other shots.
  const base = box.w ? camera({ kind: 'board' }, box.w, box.h).scale : 1;
  const cam = camera(now, box.w || WORLD.w, box.h || WORLD.h);
  const x = useSharedValue(cam.x);
  const y = useSharedValue(cam.y);
  const k = useSharedValue(cam.scale / base);
  const [ready, setReady] = useState(false);
  const goal = cam.scale / base;
  useEffect(() => {
    if (!box.w) return;
    const o = { duration: ready && !still ? 1300 : 0, easing: Easing.inOut(Easing.cubic) };
    x.value = withTiming(cam.x, o);
    y.value = withTiming(cam.y, o);
    k.value = withTiming(goal, o);
    if (!ready) setReady(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, [box.w, box.h, cam.x, cam.y, goal, ready, still, x, y, k]);
  const film = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: k.value }] }));

  const tall = SPOT.h * base;
  const wide = figureWidth(tall);
  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: c.deep }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <Tap label={t(close ? 'class.seeRoom' : 'class.seeBoard')} onPress={() => setMine({ over: auto, kind: close ? 'wide' : 'board' })} style={{ flex: 1 }}>
        {box.w > 0 && (
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: WORLD.w * base, height: WORLD.h * base, transformOrigin: 'top left' }, film]}>
            <Image source={PICTURE[teacher]} style={{ width: '100%', height: '100%' }} resizeMode="stretch" />
            <View style={{ position: 'absolute', left: SCREEN.x * base, top: SCREEN.y * base, width: SCREEN.w * base, height: SCREEN.h * base, backgroundColor: c.navy, overflow: 'hidden' }}>
              {board.spec && <LiveBoard key={JSON.stringify(board.spec)} spec={board.spec} from={board.from} to={board.to} />}
            </View>
            <View style={{ position: 'absolute', left: SPOT.x * base - wide / 2, top: SPOT.y * base - tall }}>
              <TeacherLive id={teacher} size={wide} pointing={pointing} mood={mood} />
            </View>
            <View style={{ position: 'absolute', left: (LECTERN.x - 26) * base, top: (LECTERN.y + LECTERN.h - 16) * base, width: (LECTERN.w + 52) * base, height: 30 * base, borderRadius: 999, backgroundColor: 'rgba(40,24,10,0.25)' }} />
            <View style={{ position: 'absolute', left: LECTERN.x * base, top: LECTERN.y * base, width: LECTERN.w * base, height: LECTERN.h * base, backgroundColor: '#C9A673', borderBottomLeftRadius: 6 * base, borderBottomRightRadius: 6 * base }}>
              <View style={{ position: 'absolute', left: 22 * base, right: 22 * base, top: 40 * base, bottom: 22 * base, borderRadius: 6 * base, backgroundColor: '#D8B685' }} />
              <View style={{ position: 'absolute', left: -16 * base, right: -16 * base, top: -4 * base, height: 26 * base, borderRadius: 6 * base, backgroundColor: '#E2C294' }} />
            </View>
          </Animated.View>
        )}
      </Tap>
      {children}
    </View>
  );
}
