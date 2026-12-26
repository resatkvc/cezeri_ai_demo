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

/** Some recognisers never report the end (for example when the language pack is missing), so silence ends the turn. */
const SILENCE_MS = 8000;
const GRACE_MS = 1500;

export function useListen(lang: Lang, onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const [error, setError] = useState<ListenError | null>(null);
  const [supported] = useState(() => !!webCtor() || nativeAvailable());
  const turn = useRef<{ stop: () => void; drop: () => void } | null>(null);
  const cb = useRef(onText);
  useEffect(() => {
    cb.current = onText;
  }, [onText]);

  const start = useCallback(async () => {
    turn.current?.drop();
    setError(null);
    setPartial('');
    let last = '';
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let halt = () => {};
    let clean = () => {};

    const finish = (why?: ListenError) => {
      if (done) return;
      done = true;
      turn.current = null;
      clearTimeout(timer);
      clean();
      setListening(false);
      setPartial('');
      const text = last.trim();
      if (text) cb.current(text);
      else if (why) setError((e) => e ?? why);
    };
    const stop = (why?: ListenError) => {
      halt();
      clearTimeout(timer);
      if (!done) timer = setTimeout(() => finish(why), GRACE_MS);
    };
    const alive = () => {
      clearTimeout(timer);
      timer = setTimeout(() => stop('nospeech'), SILENCE_MS);
    };
    const heard = (text: string) => {
      last = text;
      setPartial(text);
      alive();
    };
    const begin = () => {
      turn.current = {
        stop: () => stop(),
        drop: () => {
          last = '';
          halt();
          finish();
        },
      };
      setListening(true);
      alive();
    };
    const code = (e: string): ListenError => (/not-allowed|denied|service/.test(e) ? 'denied' : /no-speech/.test(e) ? 'nospeech' : 'failed');

    const Ctor = webCtor();
    if (Ctor) {
      const rec = new Ctor();
      rec.lang = lang === 'tr' ? 'tr-TR' : 'en-US';
      rec.interimResults = true;
      rec.onresult = (e) => !done && heard(Array.from(e.results).map((r) => r[0].transcript).join(' '));
      rec.onerror = (e) => !done && setError(code(e.error));
      rec.onend = () => finish();
      halt = () => rec.stop();
      begin();
      rec.start();
      return;
    }
    // Loaded lazily: importing it without the native module throws.
    const { ExpoSpeechRecognitionModule: M } = await import('expo-speech-recognition');
    const perm = await M.requestPermissionsAsync();
    if (!perm.granted) return setError('denied');
    const subs = [
      M.addListener('result', (e) => heard(e.results[0]?.transcript ?? last)),
      M.addListener('error', (e) => setError(code(e.error))),
      M.addListener('end', () => finish()),
    ];
    clean = () => {
      subs.forEach((x) => x.remove());
      M.abort();
    };
    halt = () => M.stop();
    begin();
    M.start({ lang: lang === 'tr' ? 'tr-TR' : 'en-US', interimResults: true });
  }, [lang]);

  const stop = useCallback(() => turn.current?.stop(), []);
  /** Leaving the screen closes the microphone and throws the unfinished question away. */
  const drop = useCallback(() => turn.current?.drop(), []);
  useEffect(() => drop, [drop]);
  return { supported, listening, partial, error, start, stop, drop };
}
