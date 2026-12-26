import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/** Seconds of screen time, refreshed at a modest rate. Rests on covered screens and when the user prefers less motion. */
export function useClock(fps = 14, on = true): number {
  const still = useReducedMotion();
  const focused = useIsFocused();
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on || still || !focused) return;
    const t0 = Date.now();
    const h = setInterval(() => setT((Date.now() - t0) / 1000), 1000 / fps);
    return () => clearInterval(h);
  }, [fps, on, still, focused]);
  return t;
}
