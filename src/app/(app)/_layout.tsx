import { Redirect, Stack, usePathname } from 'expo-router';
import React from 'react';

import { useMe } from '@/store';
import { c } from '@/theme/tokens';
import { Shell, homeOf } from '@/ui/shell';

const ROLE_AREAS = ['student', 'teacher', 'parent', 'admin'];

export default function AppLayout() {
  const me = useMe();
  const area = usePathname().split('/')[1];
  if (!me) return <Redirect href="/login" />;
  // Each role only opens its own area; shared screens have no role prefix.
  if (ROLE_AREAS.includes(area) && area !== me.role) return <Redirect href={homeOf(me.role) as never} />;
  return (
    <Shell>
      <Stack screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 180, contentStyle: { backgroundColor: c.cream } }} />
    </Shell>
  );
}
