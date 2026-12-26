import { admin } from './admin';
import { common } from './common';
import { family } from './family';
import { learn } from './learn';
import { student } from './student';
import { teacher } from './teacher';

export const strings = { ...common, ...learn, ...student, ...teacher, ...family, ...admin };
export type Key = keyof typeof strings;
