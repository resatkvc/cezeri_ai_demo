import { common } from './common';
import { learn } from './learn';
import { student } from './student';

export const strings = { ...common, ...learn, ...student };
export type Key = keyof typeof strings;
