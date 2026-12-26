import { sentences, speakable } from '@/domain/speech';
import { voiceKey } from '@/domain/voiceKey';
import { recordable } from '@/services/ai/script';

import { CLIPS } from '@/services/voices/clips';

test('every sentence of the lessons is recorded, in both languages', () => {
  const missing = new Set<string>();
  for (const { teacher, say } of recordable()) {
    for (const lang of ['tr', 'en'] as const) {
      for (const part of sentences(say[lang])) {
        const spoken = speakable(part, lang);
        if (!CLIPS[voiceKey(teacher, lang, spoken)]) missing.add(`${teacher} ${lang}: ${spoken}`);
      }
    }
  }
  expect([...missing]).toEqual([]);
});

test('recordings have a plausible length', () => {
  for (const [key, [, ms]] of Object.entries(CLIPS)) expect({ key, ok: ms > 250 && ms < 20_000 }).toEqual({ key, ok: true });
});

test('steps are spoken one by one, never run together', () => {
  const joined = recordable().flatMap(({ say }) => [say.tr, say.en]).flatMap(sentences).filter((x) => /=\s*[\d.,]+\s+[\p{L}\d]+[^=]*=/u.test(x));
  expect(joined.filter((x) => !/[,;:→]/.test(x))).toEqual([]);
});
