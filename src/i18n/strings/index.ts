import { common } from './common';
import { learn } from './learn';

export const strings = { ...common, ...learn };
export type Key = keyof typeof strings;
