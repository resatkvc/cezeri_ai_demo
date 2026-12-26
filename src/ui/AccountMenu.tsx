import { router } from 'expo-router';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT, type Key } from '@/i18n';
import { stopVoice } from '@/services/voice';
import { useMe, useStore } from '@/store';
import { c, radius } from '@/theme/tokens';

import { Avatar, Icon, Sheet, Tap, Txt, useWide } from './kit';
import { ROLE_COLOR } from './roles';

export type MenuItem = { href: string; key: Key; icon: string };

/** Leaves the account; the next person signs in with their own details. */
export function signOut() {
  stopVoice();
  useStore.getState().logout();
  router.replace('/login');
}

/** Everything about the account behind one button: a panel under the picture on wide screens, a sheet on phones. */
export function AccountMenu({ open, onClose, items }: { open: boolean; onClose: () => void; items: MenuItem[] }) {
  const { t } = useT();
  const wide = useWide();
  const inset = useSafeAreaInsets();
  const me = useMe();
  if (!me) return null;
  const line = (icon: string, title: string, onPress: () => void, color: string = c.deep) => (
    <Tap key={title} onPress={() => { onClose(); onPress(); }} label={title} style={{ flexDirection: 'row', gap: 14, alignItems: 'center', minHeight: 48, paddingHorizontal: 10, borderRadius: radius.m }}>
      <Icon name={icon} color={color} />
      <Txt v="label" color={color}>{title}</Txt>
    </Tap>
  );
  const body = (
    <View>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 10, paddingBottom: 12 }}>
        <Avatar name={me.name} size={46} color={ROLE_COLOR[me.role]} />
        <View style={{ flex: 1 }}>
          <Txt v="h3" color={c.deep}>{me.name}</Txt>
          <Txt v="small" color={c.muted}>{t(`role.${me.role}`)}</Txt>
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: c.line, marginBottom: 6 }} />
      {items.map((it) => line(it.icon, t(it.key), () => { stopVoice(); router.navigate(it.href as never); }))}
      <View style={{ height: 1, backgroundColor: c.line, marginVertical: 6 }} />
      {line('logout', t('profile.logout'), signOut, c.bad)}
    </View>
  );
  if (!wide) return <Sheet open={open} onClose={onClose} title={t('shell.account')}>{body}</Sheet>;
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel={t('close')} onPress={onClose} style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', top: inset.top + 66, right: 24, width: 290, backgroundColor: c.white, borderRadius: radius.l, borderWidth: 1, borderColor: c.line, padding: 12, shadowColor: '#06213B', shadowOpacity: 0.22, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 12 }}>{body}</View>
    </Modal>
  );
}
