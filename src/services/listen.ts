import { requireOptionalNativeModule } from 'expo';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import type { Lang } from '@/content';

type WebRec = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void; onerror: (e: { error: string }) => void; onend: () => void; start: () => void; stop: () => void };
type WebWindow = { SpeechRecognition?: new () => WebRec; webkitSpeechRecognition?: new () => WebRec };

const webCtor = () => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
  const w = window as unknown as WebWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
/** Expo Go does not ship the recogniser; there the UI offers typing instead. */
const nativeAvailable = () => Platform.OS !== 'web' && requireOptionalNativeModule('ExpoSpeechRecognition') !== null;

export type ListenError = 'denied' | 'nospeech' | 'failed';

export function useListen(lang: Lang, onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const [error, setError] = useState<ListenError | null>(null);
  const [supported] = useState(() => !!webCtor() || nativeAvailable());
  const stopRef = useRef<() => void>(() => {});
  const cb = useRef(onText);
  useEffect(() => {
    cb.current = onText;
  }, [onText]);

  const start = useCallback(async () => {
    setError(null);
    setPartial('');
    let last = '';
    const finish = () => {
      setListening(false);
      setPartial('');
      if (last.trim()) cb.current(last.trim());
      last = '';
    };
    const code = (e: string): ListenError => (/not-allowed|denied|service/.test(e) ? 'denied' : /no-speech/.test(e) ? 'nospeech' : 'failed');
    const Ctor = webCtor();
    if (Ctor) {
      const rec = new Ctor();
      rec.lang = lang === 'tr' ? 'tr-TR' : 'en-US';
      rec.interimResults = true;
      rec.onresult = (e) => {
        last = Array.from(e.results).map((r) => r[0].transcript).join(' ');
        setPartial(last);
      };
      rec.onerror = (e) => setError(code(e.error));
      rec.onend = finish;
      stopRef.current = () => rec.stop();
      setListening(true);
      rec.start();
      return;
    }
    // Loaded lazily: importing it without the native module throws.
    const { ExpoSpeechRecognitionModule: M } = await import('expo-speech-recognition');
    const perm = await M.requestPermissionsAsync();
    if (!perm.granted) return setError('denied');
    const subs = [
      M.addListener('result', (e) => {
        last = e.results[0]?.transcript ?? last;
        setPartial(last);
      }),
      M.addListener('error', (e) => setError(code(e.error))),
      M.addListener('end', () => {
        subs.forEach((x) => x.remove());
        finish();
      }),
    ];
    stopRef.current = () => M.stop();
    setListening(true);
    M.start({ lang: lang === 'tr' ? 'tr-TR' : 'en-US', interimResults: true });
  }, [lang]);

  const stop = useCallback(() => stopRef.current(), []);
  useEffect(() => () => stopRef.current(), []);
  return { supported, listening, partial, error, start, stop };
}
