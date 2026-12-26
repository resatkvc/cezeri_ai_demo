import * as Speech from 'expo-speech';
import { create } from 'zustand';

import { getTeacher, type Lang, type TeacherId } from '@/content';
import { sentences, speakable } from '@/domain/speech';
import { voiceKey } from '@/domain/voiceKey';
import { chooseVoice, type DeviceVoice } from '@/domain/voices';

import { CLIPS } from './voices/clips';
import { playClip, warmClip } from './voices/play';

type VoiceState = { id: string | null; caption: string; index: number; total: number; /** Start and expected length of the current sentence. */ at: number; ms: number; missing: boolean };
/** Who is speaking right now and which sentence; drives captions, mouth movement and the board. */
export const useVoice = create<VoiceState>(() => ({ id: null, caption: '', index: 0, total: 1, at: 0, ms: 1, missing: false }));

/** Milliseconds per character at normal speed, corrected after every spoken sentence. */
const pace: Record<Lang, number> = { tr: 72, en: 66 };

let token = 0;
let known: DeviceVoice[] | null = null;

async function deviceVoices(): Promise<DeviceVoice[]> {
  if (known) return known;
  let voices: Speech.Voice[] = [];
  for (let i = 0; i < 4 && !voices.length; i++) {
    // browsers fill the voice list asynchronously
    // and never answer at all when they have none
    voices = await Promise.race([Speech.getAvailableVoicesAsync().catch(() => []), new Promise<Speech.Voice[]>((r) => setTimeout(() => r([]), 500))]);
    if (!voices.length) await new Promise((r) => setTimeout(r, 150));
  }
  return (known = voices);
}

/** Ends the recorded sentence that is playing, if there is one. */
let endClip: (() => void) | null = null;

function playSentence(file: number, ms: number, rate: number): Promise<void> {
  return new Promise((done) => {
    let silence: () => void = () => {};
    const end = () => {
      if (endClip !== end) return;
      endClip = null;
      clearTimeout(limit);
      silence();
      done();
    };
    endClip = end;
    // Loading may take a moment; a file that never ends must not stop the lesson.
    const limit = setTimeout(end, ms / rate + 2500);
    silence = playClip(file, rate, end);
  });
}

export function stopVoice() {
  token++;
  endClip?.();
  void Speech.stop();
  useVoice.setState({ id: null, caption: '', index: 0 });
}

/** Speaks sentence by sentence so captions and board stay in step with the voice. Resolves to true when it was not cut off. */
export async function say(id: string, text: string, lang: Lang, teacherId: TeacherId = 'mizan', rate = 1): Promise<boolean> {
  stopVoice();
  const mine = token;
  const t = getTeacher(teacherId);
  const parts = sentences(text);
  useVoice.setState({ id, caption: parts[0] ?? '', index: 0, total: Math.max(1, parts.length), at: Date.now(), ms: 60_000 });
  // Recorded when every sentence is available, so the voice never changes in the middle of an answer.
  const clips = parts.map((p) => CLIPS[voiceKey(teacherId, lang, speakable(p, lang))]);
  if (clips.length > 0 && clips.every(Boolean)) {
    for (let i = 0; i < parts.length && mine === token; i++) {
      const [file, ms] = clips[i];
      useVoice.setState({ caption: parts[i], index: i, at: Date.now(), ms: ms / rate, missing: false });
      if (clips[i + 1]) warmClip(clips[i + 1][0]);
      await playSentence(file, ms, rate);
      if (mine === token && i + 1 < parts.length) await new Promise((r) => setTimeout(r, 160));
    }
    if (mine !== token) return false;
    useVoice.setState({ id: null, caption: '', index: 0 });
    return true;
  }
  const voices = await deviceVoices();
  const voice = chooseVoice(voices, lang, t.gender);
  if (mine !== token) return false;
  useVoice.setState({ missing: voices.length > 0 && !voice.id });
  for (let i = 0; i < parts.length && mine === token; i++) {
    const spoken = speakable(parts[i], lang);
    const speed = t.rate * rate;
    const at = Date.now();
    const ms = Math.max(700, (spoken.length * pace[lang]) / speed);
    useVoice.setState({ caption: parts[i], index: i, at, ms });
    await new Promise<void>((done) => {
      // Devices without a voice never call back; the timer keeps captions moving there.
      const limit = setTimeout(done, 2500 + (spoken.length * 105) / rate);
      const end = () => {
        clearTimeout(limit);
        done();
      };
      const finish = () => {
        const took = Date.now() - at;
        // A voice that fails or skips a sentence must not rush the lesson; leave time to read the caption.
        if (took < ms * 0.3) return void setTimeout(end, ms - took);
        pace[lang] = Math.min(140, Math.max(35, pace[lang] * 0.6 + ((took * speed) / spoken.length) * 0.4));
        end();
      };
      Speech.speak(spoken, { language: lang === 'tr' ? 'tr-TR' : 'en-US', voice: voice.id, pitch: t.pitch * voice.pitch, rate: speed, onDone: finish, onStopped: end, onError: finish });
    });
  }
  if (mine !== token) return false;
  useVoice.setState({ id: null, caption: '', index: 0 });
  return true;
}
