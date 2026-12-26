import { mergeReadings, tidyReading } from '@/domain/photoText';
import type { Lang } from '@/content';

export const READER: number = require('../../../assets/ocr/reader.html');

type Answer = { ready?: boolean; id?: string; text?: string; sure?: number; error?: string };
export type ReadPhoto = (image: string, lang: Lang) => Promise<string>;

/** Talks to the reading page (media-pipeline/ocr-page.js), which runs hidden on this device. */
export class ReaderLink {
  private waiting = new Map<string, { ok: (t: string) => void; no: (e: Error) => void }>();
  private ready!: () => void;
  private started = new Promise<void>((r) => { this.ready = r; });
  private n = 0;
  constructor(private post: (message: string) => void) {}

  receive(raw: unknown) {
    let m: Answer | undefined;
    try {
      m = typeof raw === 'string' ? (JSON.parse(raw) as { ocr?: Answer }).ocr : undefined;
    } catch {
      return;
    }
    if (!m) return;
    if (m.ready) return this.ready();
    const w = this.waiting.get(m.id ?? '');
    if (w) {
      this.waiting.delete(m.id!);
      if (m.error) w.no(new Error(m.error));
      else w.ok(m.text ?? '');
    } else if (m.error) {
      this.waiting.forEach((x) => x.no(new Error(m.error)));
      this.waiting.clear();
    }
  }

  private one(image: string, lang: string): Promise<string> {
    const id = `r${++this.n}`;
    return new Promise((ok, no) => {
      const limit = setTimeout(() => { this.waiting.delete(id); no(new Error('timeout')); }, 25_000);
      this.waiting.set(id, { ok: (t) => { clearTimeout(limit); ok(t); }, no: (e) => { clearTimeout(limit); no(e); } });
      this.post(JSON.stringify({ read: { id, lang, image } }));
    });
  }

  read: ReadPhoto = async (image, lang) => {
    await Promise.race([this.started, new Promise((_, no) => setTimeout(() => no(new Error('not started')), 15_000))]);
    if (lang === 'en') return tidyReading(await this.one(image, 'eng'), 'en');
    const tr = await this.one(image, 'tur');
    const en = await this.one(image, 'eng');
    return tidyReading(mergeReadings(tr, en, await this.one(image, 'tur+eng')), 'tr');
  };
}
