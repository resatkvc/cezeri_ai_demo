import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { useT } from '@/i18n';
import { radius } from '@/theme/tokens';
import { BOARD, BlueprintBackdrop, Visual } from '@/visuals/Visual';
import type { VisualSpec } from '@/visuals/types';

import { Tap } from './kit';

/** Plays a board drawing once; tap to play it again. */
export function BoardPicture({ spec, ms = 3600, round = radius.m, bare }: { spec: VisualSpec; ms?: number; round?: number; bare?: boolean }) {
  const { lang, t } = useT();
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
        <Svg width="100%" height="100%" viewBox={`0 0 ${BOARD.w} ${BOARD.h}`}>
          {!bare && <BlueprintBackdrop w={BOARD.w} h={BOARD.h} />}
          <Visual spec={spec} t={k} lang={lang} />
        </Svg>
      </View>
    </Tap>
  );
}
