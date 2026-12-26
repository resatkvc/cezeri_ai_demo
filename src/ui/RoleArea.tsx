import { Redirect, Stack } from 'expo-router';
import React from 'react';

import type { Role } from '@/domain/types';
import { useMe } from '@/store';
import { c } from '@/theme/tokens';

import { homeOf } from './shell';

export const stackOptions = { headerShown: false, animation: 'fade', animationDuration: 180, contentStyle: { backgroundColor: c.cream } } as const;

/** Each role only opens its own area. Guarding here keeps the outer navigator mounted while roles switch. */
export function RoleArea({ role }: { role: Role }) {
  const me = useMe();
  if (me && me.role !== role) return <Redirect href={homeOf(me.role) as never} />;
  return <Stack screenOptions={stackOptions} />;
}
