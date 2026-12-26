import { Redirect, Stack, usePathname } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { canOpen } from '@/domain/access';
import { useMe } from '@/store';
import { Denied } from '@/ui/Denied';
import { stackOptions } from '@/ui/RoleArea';
import { Shell } from '@/ui/shell';

export default function AppLayout() {
  const me = useMe();
  const path = usePathname();
  if (!me) return <Redirect href="/login" />;
  return (
    <Shell>
      {/* The navigator stays mounted under the notice, so the way home always works. */}
      <View style={{ flex: 1 }}>
        <Stack screenOptions={stackOptions} />
        {!canOpen(me.role, path) && <Denied role={me.role} />}
      </View>
    </Shell>
  );
}
