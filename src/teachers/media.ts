import type { TeacherId } from '@/content';

/** Filmed with media-pipeline/teacher.mjs from Microsoft Rocketbox avatars (MIT licence). */
export type Clip = 'rest' | 'idle' | 'talk' | 'point' | 'listen';

export const CLIPS: Record<TeacherId, Record<Clip, number>> = {
  mizan: { rest: require('../../assets/teachers/mizan-rest.webp'), idle: require('../../assets/teachers/mizan-idle.webp'), talk: require('../../assets/teachers/mizan-talk.webp'), point: require('../../assets/teachers/mizan-point.webp'), listen: require('../../assets/teachers/mizan-listen.webp') },
  damla: { rest: require('../../assets/teachers/damla-rest.webp'), idle: require('../../assets/teachers/damla-idle.webp'), talk: require('../../assets/teachers/damla-talk.webp'), point: require('../../assets/teachers/damla-point.webp'), listen: require('../../assets/teachers/damla-listen.webp') },
  divit: { rest: require('../../assets/teachers/divit-rest.webp'), idle: require('../../assets/teachers/divit-idle.webp'), talk: require('../../assets/teachers/divit-talk.webp'), point: require('../../assets/teachers/divit-point.webp'), listen: require('../../assets/teachers/divit-listen.webp') },
  echo: { rest: require('../../assets/teachers/echo-rest.webp'), idle: require('../../assets/teachers/echo-idle.webp'), talk: require('../../assets/teachers/echo-talk.webp'), point: require('../../assets/teachers/echo-point.webp'), listen: require('../../assets/teachers/echo-listen.webp') },
};
export const SHADOW: number = require('../../assets/teachers/shadow.webp');
export const PORTRAIT: Record<TeacherId, { bust: number; half: number }> = {
  mizan: { bust: require('../../assets/teachers/mizan-bust.webp'), half: require('../../assets/teachers/mizan-half.webp') },
  damla: { bust: require('../../assets/teachers/damla-bust.webp'), half: require('../../assets/teachers/damla-half.webp') },
  divit: { bust: require('../../assets/teachers/divit-bust.webp'), half: require('../../assets/teachers/divit-half.webp') },
  echo: { bust: require('../../assets/teachers/echo-bust.webp'), half: require('../../assets/teachers/echo-half.webp') },
};
