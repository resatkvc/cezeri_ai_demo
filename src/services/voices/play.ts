import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

let ready = false;

/** Plays a recorded sentence and calls back at its end. Returns the function that silences it. */
export function playClip(file: number, rate: number, onEnd: () => void): () => void {
  if (!ready) {
    ready = true;
    // A lesson should also be heard when the ring switch of an iPhone is off.
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }
  const player = createAudioPlayer(file);
  const sub = player.addListener('playbackStatusUpdate', (st) => {
    if (st.didJustFinish) onEnd();
  });
  if (rate !== 1) player.setPlaybackRate(rate, 'high');
  player.play();
  return () => {
    sub.remove();
    player.pause();
    player.remove();
  };
}

/** Files are inside the app; nothing to fetch ahead. */
export function warmClip(_file: number) {}
