import { canOpen } from '@/domain/access';
import { seedUsers } from '@/domain/seed';
import type { Role } from '@/domain/types';
import { api } from '@/services/mockApi';

const users = seedUsers();
const login = (role: Role, name: string, password: string) => api.login(users, role, name, password).then((u) => u.name, (e) => [e.code, e.owner].filter(Boolean).join(':'));

it.each<[Role, string, string, string]>([
  ['student', '6101', 'nesrin2026', 'Nesrin Kavcı'],
  ['student', ' Nesrin@cezeri.demo ', 'nesrin2026', 'Nesrin Kavcı'],
  ['teacher', 'resat@cezeri.demo', 'resat2026', 'Reşat Kavcı'],
  ['parent', 'halil@cezeri.demo', 'halil2026', 'Halil Kavcı'],
  ['admin', 'ersin@cezeri.demo', 'ersin2026', 'Ersin İşçioğlu'],
  // wrong details never say whose account it is
  ['student', '6101', 'resat2026', 'credentials'],
  ['student', '9999', 'nesrin2026', 'credentials'],
  ['student', '', '', 'empty'],
  ['teacher', 'resat@cezeri.demo', '', 'empty'],
  // right details, wrong door
  ['teacher', '6101', 'nesrin2026', 'role:student'],
  ['admin', 'resat@cezeri.demo', 'resat2026', 'role:teacher'],
])('%s signs in as %s / %s: %s', async (role, name, password, result) => expect(await login(role, name, password)).toBe(result));

it('checks the role for phone sign-in and refuses a paused account', async () => {
  await expect(api.requestOtp(users, 'parent', '0555 000 00 03')).resolves.toMatchObject({ role: 'parent' });
  await expect(api.requestOtp(users, 'admin', '0555 000 00 03')).rejects.toMatchObject({ code: 'role', owner: 'parent' });
  const paused = users.map((u) => (u.number === '6101' ? { ...u, active: false } : u));
  await expect(api.login(paused, 'student', '6101', 'nesrin2026')).rejects.toMatchObject({ code: 'inactive' });
});

it('keeps every role in its own area', () => {
  expect(canOpen('student', '/student/tasks')).toBe(true);
  for (const p of ['/teacher', '/teacher/tasks/1', '/parent', '/admin/reports', '/messages']) expect(canOpen('student', p)).toBe(false);
  expect(canOpen('teacher', '/market')).toBe(false);
  expect(canOpen('parent', '/market/math')).toBe(true);
  expect(canOpen('admin', '/student')).toBe(false);
  for (const r of ['student', 'teacher', 'parent', 'admin'] as const) for (const p of ['/profile', '/settings', '/notifications', '/lesson/m6-frac-add']) expect(canOpen(r, p)).toBe(true);
});
