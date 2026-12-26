import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { getTeacher, type TeacherId } from '@/content';
import { useVoice } from '@/services/voice';

import { FIGURE, TeacherFigure, type Mood } from './TeacherFigure';

/** Seconds since mount, refreshed at a modest rate; frozen when the user prefers less motion. */
export function useClock(fps = 14, on = true): number {
  const still = useReducedMotion();
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on || still) return;
    const t0 = Date.now();
    const h = setInterval(() => setT((Date.now() - t0) / 1000), 1000 / fps);
    return () => clearInterval(h);
  }, [fps, on, still]);
  return t;
}

type Props = { id: TeacherId; size?: number; mood?: Mood; pointing?: boolean; fps?: number; bust?: boolean; still?: boolean };
/** The animated teacher. The mouth moves only while this teacher is actually speaking. */
export function TeacherLive({ id, size = 200, mood = 'idle', pointing, fps = 14, bust, still }: Props) {
  const time = useClock(fps, !still);
  const speaking = useVoice((v) => !!v.id && v.id.startsWith(id));
  const wave = Math.abs(Math.sin(time * 9.5) * 0.7 + Math.sin(time * 15.3) * 0.45);
  const phase = (time + id.length) % 3.9;
  const h = bust ? 236 : FIGURE.h;
  return (
    <Svg width={size} height={(size * (h + 34)) / FIGURE.w} viewBox={`0 -34 ${FIGURE.w} ${h + 34}`} accessibilityLabel={getTeacher(id).name}>
      <TeacherFigure
        id={id}
        bust={bust}
        time={time}
        mood={speaking ? 'happy' : mood}
        mouth={speaking ? Math.max(0.12, wave) : 0}
        blink={phase < 0.13 ? 1 : 0}
        look={pointing ? -0.7 : Math.sin(time * 0.5) * 0.5}
        arm={pointing ? 0.75 + Math.sin(time * 1.4) * 0.2 : speaking ? 0.4 + Math.sin(time * 2) * 0.35 : 0.1}
      />
    </Svg>
  );
}
