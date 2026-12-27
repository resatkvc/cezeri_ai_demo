import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { getTeacher, type TeacherId } from '@/content';

import { CLIPS, SHADOW, type Clip } from './media';

/** Goes back to standing only after a short silence, so the pause between two sentences does not interrupt a gesture. */
function useSettled(clip: Clip): Clip {
  const [now, setNow] = useState(clip);
  useEffect(() => {
    const h = setTimeout(() => setNow(clip), clip === 'idle' ? 700 : 0);
    return () => clearTimeout(h);
  }, [clip]);
  return now;
}

/**
 * The teacher in the classroom. Every clip starts and ends in the same pose, so the next one can fade in over the last.
 * The old clip stays until the new one is on screen. `light` fetches a clip only when it is needed.
 */
export function StageTeacher({ id, clip, style, light }: { id: TeacherId; clip: Clip; style?: ViewStyle; light?: boolean }) {
  const still = useReducedMotion();
  const focused = useIsFocused();
  const settled = useSettled(clip);
  const want: Clip = still || !focused ? 'rest' : settled;
  const [layers, setLayers] = useState<Clip[]>(['rest']);
  if (layers[layers.length - 1] !== want) setLayers([...layers.filter((x) => x !== want).slice(-1), want]);
  const [shown, setShown] = useState<Clip | null>(null);

  useEffect(() => {
    if (!still && !light) void Asset.loadAsync(Object.values(CLIPS[id])).catch(() => {});
  }, [id, still, light]);
  // Once the new clip covers the old one, the old one may go.
  useEffect(() => {
    if (shown !== want) return;
    const h = setTimeout(() => setLayers((x) => (x.length > 1 ? x.slice(-1) : x)), 260);
    return () => clearTimeout(h);
  }, [shown, want]);

  const fill = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' } as const;
  return (
    <View accessible accessibilityLabel={getTeacher(id).name} style={style}>
      <Image source={SHADOW} style={fill} contentFit="fill" />
      {layers.map((x) => (
        <Layer key={`${id}-${x}`} source={CLIPS[id][x]} style={fill} onReady={() => setShown(x)} />
      ))}
    </View>
  );
}

function Layer({ source, style, onReady }: { source: number; style: object; onReady: () => void }) {
  const seen = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: seen.get() }));
  return (
    <Animated.View style={[style, fade]}>
      <Image source={source} style={style} contentFit="fill" autoplay onLoad={() => { seen.set(withTiming(1, { duration: 180 })); onReady(); }} />
    </Animated.View>
  );
}
