import React, { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import type { TeacherId } from '@/content';
import { useT } from '@/i18n';
import { StageTeacher } from '@/teachers/StageTeacher';
import type { Clip } from '@/teachers/media';
import { c } from '@/theme/tokens';
import { LiveBoard } from '@/ui/Board';
import { Tap } from '@/ui/kit';
import type { VisualSpec } from '@/visuals/types';

import { FILMED, SCREEN, WORLD, camera, type Shot } from './stage';

const PICTURE: Record<TeacherId, number> = {
  mizan: require('../../../assets/classroom/mizan.jpg'),
  damla: require('../../../assets/classroom/damla.jpg'),
  divit: require('../../../assets/classroom/divit.jpg'),
  echo: require('../../../assets/classroom/echo.jpg'),
};

type Props = { teacher: TeacherId; shot: Shot; board: { spec?: VisualSpec; from: number; to: number }; clip: Clip; light?: boolean; children?: React.ReactNode };

/** The smart classroom: one picture, a live board and the teacher, filmed by a moving camera. Tap to look at the board or back at the class. */
export function Room({ teacher, shot, board, clip, light, children }: Props) {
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

  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: c.deep }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <Tap label={t(close ? 'class.seeRoom' : 'class.seeBoard')} onPress={() => setMine({ over: auto, kind: close ? 'wide' : 'board' })} style={{ flex: 1 }}>
        {box.w > 0 && (
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: WORLD.w * base, height: WORLD.h * base, transformOrigin: 'top left' }, film]}>
            <Image source={PICTURE[teacher]} style={{ width: '100%', height: '100%' }} resizeMode="stretch" />
            <View style={{ position: 'absolute', left: SCREEN.x * base, top: SCREEN.y * base, width: SCREEN.w * base, height: SCREEN.h * base, backgroundColor: c.navy, overflow: 'hidden' }}>
              {board.spec && <LiveBoard key={JSON.stringify(board.spec)} spec={board.spec} from={board.from} to={board.to} />}
            </View>
            <StageTeacher id={teacher} clip={clip} light={light} style={{ position: 'absolute', left: FILMED.x * base, top: FILMED.y * base, width: FILMED.w * base, height: FILMED.h * base }} />
          </Animated.View>
        )}
      </Tap>
      {children}
    </View>
  );
}
