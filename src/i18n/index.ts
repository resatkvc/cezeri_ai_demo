import { createInstance } from 'i18next';
import { useMemo } from 'react';
import { initReactI18next } from 'react-i18next';

import type { L, Lang } from '@/content/types';
import { toEuro } from '@/domain/packages';
import { useStore } from '@/store';

import { strings, type Key } from './strings';

const pick = (i: 0 | 1) => Object.fromEntries(Object.entries(strings).map(([k, v]) => [k, v[i]]));

const i18n = createInstance();
void i18n.use(initReactI18next).init({
  resources: { tr: { translation: pick(0) }, en: { translation: pick(1) } },
  lng: useStore.getState().lang,
  fallbackLng: 'tr',
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});
useStore.subscribe((s, p) => {
  if (s.lang !== p.lang) void i18n.changeLanguage(s.lang);
});

const LOCALE: Record<Lang, string> = { tr: 'tr-TR', en: 'en-GB' };

export function translator(lang: Lang) {
  const fixed = i18n.getFixedT(lang);
  const t = (key: Key, p?: Record<string, string | number>): string => fixed(key, p as never) as unknown as string;
  return {
    lang,
    t,
    /** Picks the active language of a bilingual content text. */
    l: (x: L) => x[lang],
    date: (at: number) => new Date(at).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'short' }),
    time: (at: number) => new Date(at).toLocaleTimeString(LOCALE[lang], { hour: '2-digit', minute: '2-digit' }),
    weekday: (at: number) => new Date(at).toLocaleDateString(LOCALE[lang], { weekday: 'short' }),
    money: (n: number) => (lang === 'tr' ? `${n.toLocaleString('tr-TR')} TL` : `€${toEuro(n).toLocaleString('en-GB')}`),
    num: (n: number) => n.toLocaleString(LOCALE[lang]),
    ago: (at: number) => {
      const m = Math.floor((Date.now() - at) / 60_000);
      return m < 1 ? t('justNow') : m < 60 ? t('minAgo', { n: m }) : m < 1440 ? t('hourAgo', { n: Math.floor(m / 60) }) : t('dayAgo', { n: Math.floor(m / 1440) });
    },
  };
}
/** Reads the language from the store, so every screen re-renders in the same frame as the switch. */
export function useT() {
  const lang = useStore((s) => s.lang);
  return useMemo(() => translator(lang), [lang]);
}
export type { Key };
