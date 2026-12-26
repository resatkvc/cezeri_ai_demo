import { loaded } from '../playable.web';

let audio: HTMLAudioElement | null = null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

/**
 * Plays a recorded sentence and calls back at its end. Returns the function that silences it.
 * One element is used for every sentence: Safari only lets an element continue that a tap has started once.
 */
export function playClip(file: number, rate: number, onEnd: () => void): () => void {
  let live = true;
  if (!audio) {
    audio = new Audio(SILENCE);
    // Started while the tap still counts; the sentence follows as soon as it is loaded.
    void audio.play().catch(() => {});
  }
  const el = audio;
  void loaded(file).then((url) => {
    if (!live) return;
    el.src = url;
    el.defaultPlaybackRate = rate;
    el.playbackRate = rate;
    el.preservesPitch = true;
    el.onended = onEnd;
    // When the browser refuses sound, the caller's own timer keeps captions and board moving.
    void el.play().catch(() => {});
  });
  return () => {
    live = false;
    el.onended = null;
    el.pause();
  };
}

/** Loads the next sentence, so there is no gap before it. */
export function warmClip(file: number) {
  void loaded(file);
}
