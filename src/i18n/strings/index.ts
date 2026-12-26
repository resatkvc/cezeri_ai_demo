import { common } from './common';
import { learn } from './learn';
import { student } from './student';
import { teacher } from './teacher';

export const strings = { ...common, ...learn, ...student, ...teacher };
export type Key = keyof typeof strings;
