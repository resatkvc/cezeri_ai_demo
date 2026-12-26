import * as Speech from 'expo-speech';
import { create } from 'zustand';

import { getTeacher, type Lang, type TeacherId } from '@/content';
import { sentences, speakable } from '@/domain/speech';

type VoiceState = { id: string | null; caption: string; index: number; missing: boolean };
/** Who is speaking right now and which sentence; drives captions and mouth movement. */
export const useVoice = create<VoiceState>(() => ({ id: null, caption: '', index: 0, missing: false }));

let token = 0;
const cache: Partial<Record<Lang, string | null>> = {};

async function pickVoice(lang: Lang): Promise<string | undefined> {
  if (cache[lang] === undefined) {
    let voices: Speech.Voice[] = [];
    for (let i = 0; i < 4 && !voices.length; i++) {
      // browsers fill the voice list asynchronously
      voices = await Speech.getAvailableVoicesAsync().catch(() => []);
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

/** Speaks sentence by sentence so captions stay in step with the voice. */
export async function say(id: string, text: string, lang: Lang, teacherId: TeacherId = 'mizan', rate = 1): Promise<void> {
  stopVoice();
  const mine = token;
  const t = getTeacher(teacherId);
  const parts = sentences(text);
  useVoice.setState({ id, caption: parts[0] ?? '', index: 0 });
  const voice = await pickVoice(lang);
  for (let i = 0; i < parts.length && mine === token; i++) {
    useVoice.setState({ caption: parts[i], index: i });
    const spoken = speakable(parts[i], lang);
    await new Promise<void>((done) => {
      // Devices without a voice never call back; the timer keeps captions moving there.
      const limit = setTimeout(done, 2500 + (spoken.length * 105) / rate);
      const end = () => {
        clearTimeout(limit);
        done();
      };
      Speech.speak(spoken, { language: lang === 'tr' ? 'tr-TR' : 'en-US', voice, pitch: t.pitch, rate: t.rate * rate, onDone: end, onStopped: end, onError: end });
    });
  }
  if (mine === token) useVoice.setState({ id: null, caption: '', index: 0 });
}
