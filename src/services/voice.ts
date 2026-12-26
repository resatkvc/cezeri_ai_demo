import * as Speech from 'expo-speech';
import { create } from 'zustand';

import { getTeacher, type Lang, type TeacherId } from '@/content';
import { sentences, speakable } from '@/domain/speech';

type VoiceState = { id: string | null; caption: string; index: number; total: number; /** Start and expected length of the current sentence. */ at: number; ms: number; missing: boolean };
/** Who is speaking right now and which sentence; drives captions, mouth movement and the board. */
export const useVoice = create<VoiceState>(() => ({ id: null, caption: '', index: 0, total: 1, at: 0, ms: 1, missing: false }));

/** How far the current speech has come, 0 to 1. The sentence in progress is estimated from the pace measured so far. */
export const voiceProgress = (v: Pick<VoiceState, 'index' | 'total' | 'at' | 'ms'>, now: number) => (v.index + Math.min(1, Math.max(0, (now - v.at) / v.ms))) / v.total;

/** Milliseconds per character at normal speed, corrected after every spoken sentence. */
const pace: Record<Lang, number> = { tr: 72, en: 66 };

let token = 0;
const cache: Partial<Record<Lang, string | null>> = {};

async function pickVoice(lang: Lang): Promise<string | undefined> {
  if (cache[lang] === undefined) {
    let voices: Speech.Voice[] = [];
    for (let i = 0; i < 4 && !voices.length; i++) {
      // browsers fill the voice list asynchronously
      // and never answer at all when they have none
      voices = await Promise.race([Speech.getAvailableVoicesAsync().catch(() => []), new Promise<Speech.Voice[]>((r) => setTimeout(() => r([]), 500))]);
      if (!voices.length) await new Promise((r) => setTimeout(r, 150));
    }
    const mine = voices.filter((v) => v.language.toLowerCase().startsWith(lang));
    const best = mine.find((v) => /yelda|google|samantha|enhanced|premium|natural/i.test(`${v.name} ${v.quality}`)) ?? mine[0];
    cache[lang] = best?.identifier ?? null;
    useVoice.setState({ missing: voices.length > 0 && !best });
  }
  return cache[lang] ?? undefined;
}

export function stopVoice() {
  token++;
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
  const voice = await pickVoice(lang);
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
      Speech.speak(spoken, { language: lang === 'tr' ? 'tr-TR' : 'en-US', voice, pitch: t.pitch, rate: speed, onDone: finish, onStopped: end, onError: finish });
    });
  }
  if (mine !== token) return false;
  useVoice.setState({ id: null, caption: '', index: 0 });
  return true;
}
