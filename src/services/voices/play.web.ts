import { Asset } from 'expo-asset';

let audio: HTMLAudioElement | null = null;

/**
 * Plays a recorded sentence and calls back at its end. Returns the function that silences it.
 * One element is used for every sentence: Safari only lets an element continue that a tap has started once.
 */
export function playClip(file: number, rate: number, onEnd: () => void): () => void {
  const el = (audio ??= new Audio());
  el.src = Asset.fromModule(file).uri;
  el.defaultPlaybackRate = rate;
  el.playbackRate = rate;
  el.preservesPitch = true;
  el.onended = onEnd;
  // When the browser refuses sound, the caller's own timer keeps captions and board moving.
  void el.play().catch(() => {});
  return () => {
    el.onended = null;
    el.pause();
  };
}

/** Brings the next sentence into the browser cache, so there is no gap before it. */
export function warmClip(file: number) {
  void fetch(Asset.fromModule(file).uri).catch(() => {});
}
