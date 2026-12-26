import { Redirect, Stack } from 'expo-router';
import React from 'react';

import { useMe } from '@/store';
import { stackOptions } from '@/ui/RoleArea';
import { Shell } from '@/ui/shell';

export default function AppLayout() {
  if (!useMe()) return <Redirect href="/login" />;
  return (
    <Shell>
      <Stack screenOptions={stackOptions} />
    </Shell>
  );
}
