import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { voiceProgress } from '@/domain/speech';
import { useT } from '@/i18n';
import { useVoice } from '@/services/voice';
import { radius } from '@/theme/tokens';
import { BOARD, BlueprintBackdrop, Visual } from '@/visuals/Visual';
import type { VisualSpec } from '@/visuals/types';

import { Tap } from './kit';

const Drawing = ({ spec, k, bare }: { spec: VisualSpec; k: number; bare?: boolean }) => {
  const { lang } = useT();
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${BOARD.w} ${BOARD.h}`}>
      {!bare && <BlueprintBackdrop w={BOARD.w} h={BOARD.h} />}
      <Visual spec={spec} t={k} lang={lang} />
    </Svg>
  );
};

/** Plays a board drawing once; tap to play it again. */
export function BoardPicture({ spec, ms = 3600, round = radius.m, bare }: { spec: VisualSpec; ms?: number; round?: number; bare?: boolean }) {
  const { t } = useT();
  const still = useReducedMotion();
  const [k, setK] = useState(still ? 1 : 0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (still) return;
    const t0 = Date.now();
    const h = setInterval(() => {
      const v = Math.min(1, (Date.now() - t0) / ms);
      setK(v);
      if (v >= 1) clearInterval(h);
    }, 33);
    return () => clearInterval(h);
  }, [ms, run, still, spec]);
  return (
    <Tap label={t('tutor.replay')} onPress={() => setRun((x) => x + 1)} style={{ width: '100%', aspectRatio: BOARD.w / BOARD.h, borderRadius: round, overflow: 'hidden', backgroundColor: bare ? 'transparent' : '#0F2E4A' }}>
      <View style={{ flex: 1 }} pointerEvents="none">
        <Drawing spec={spec} k={k} bare={bare} />
      </View>
    </Tap>
  );
}

/**
 * Board that draws along with the voice: the part `from`..`to` appears while the current sentence is spoken.
 * Without a voice it draws at its own pace. A drawing never runs backwards, so a resumed sentence keeps its picture.
 */
export function LiveBoard({ spec, from, to }: { spec: VisualSpec; from: number; to: number }) {
  const still = useReducedMotion();
  const [k, setK] = useState(still ? to : from);
  const now = useRef(from);
  useEffect(() => {
    if (still || now.current >= to) return;
    const t0 = Date.now();
    const k0 = now.current;
    const h = setInterval(() => {
      const v = useVoice.getState();
      const silent = k0 + (Date.now() - t0) / 4000;
      const goal = v.id ? from + (to - from) * voiceProgress(v, Date.now()) : silent;
      // Follow gently: the pace estimate may be off for a moment.
      now.current = Math.min(to, Math.max(now.current, now.current + (goal - now.current) * 0.35));
      if (to - now.current < 0.004) now.current = to;
      setK(now.current);
      if (now.current >= to) clearInterval(h);
    }, 45);
    return () => clearInterval(h);
  }, [from, to, still]);
  return <Drawing spec={spec} k={still ? to : k} bare />;
}
