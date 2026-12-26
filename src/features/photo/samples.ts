import type { TeacherId } from '@/content';
import type { Lang } from '@/content/types';

/** Printed questions for a demo without paper; made with `node ocr.mjs --samples`. */
export const SAMPLES: Record<Lang, Record<TeacherId, number[]>> = {
  tr: {
    mizan: [require('../../../assets/ocr/tr-mizan-1.jpg'), require('../../../assets/ocr/tr-mizan-2.jpg')],
    damla: [require('../../../assets/ocr/tr-damla-1.jpg')], divit: [require('../../../assets/ocr/tr-divit-1.jpg')], echo: [require('../../../assets/ocr/tr-echo-1.jpg')],
  },
  en: {
    mizan: [require('../../../assets/ocr/en-mizan-1.jpg'), require('../../../assets/ocr/en-mizan-2.jpg')],
    damla: [require('../../../assets/ocr/en-damla-1.jpg')], divit: [require('../../../assets/ocr/en-divit-1.jpg')], echo: [require('../../../assets/ocr/en-echo-1.jpg')],
  },
};
