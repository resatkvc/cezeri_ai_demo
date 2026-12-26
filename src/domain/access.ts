import type { Role } from './types';

/** Pages that belong to some roles only. Every other page is shared. */
const RULES: [string, Role[]][] = [
  ['/student', ['student']],
  ['/teacher', ['teacher']],
  ['/parent', ['parent']],
  ['/admin', ['admin']],
  ['/market', ['student', 'parent']],
  ['/messages', ['teacher', 'parent']],
];

export function canOpen(role: Role, path: string): boolean {
  const rule = RULES.find(([base]) => path === base || path.startsWith(`${base}/`));
  return !rule || rule[1].includes(role);
}
