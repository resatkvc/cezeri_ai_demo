import { Stack } from 'expo-router';
import React from 'react';

import type { Role } from '@/domain/types';
import { useMe } from '@/store';
import { c } from '@/theme/tokens';

export const stackOptions = { headerShown: false, animation: 'fade', animationDuration: 180, contentStyle: { backgroundColor: c.cream } } as const;

/** Each role only opens its own area. The layout above shows why; nothing of the page is drawn here. */
export function RoleArea({ role }: { role: Role }) {
  const me = useMe();
  if (me && me.role !== role) return null;
  return <Stack screenOptions={stackOptions} />;
}
