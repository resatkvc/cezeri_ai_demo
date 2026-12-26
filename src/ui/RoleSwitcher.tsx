import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { DEMO } from '@/domain/seed';
import type { Role } from '@/domain/types';
import { useT } from '@/i18n';
import { stopVoice } from '@/services/voice';
import { useMe, useStore } from '@/store';
import { c, radius } from '@/theme/tokens';

import { Btn, Icon, Notice, Sheet, Tag, Tap, Txt } from './kit';

export const ROLE_ICON: Record<Role, string> = { student: 'school', teacher: 'human-male-board', parent: 'account-heart', admin: 'domain' };
export const ROLE_COLOR: Record<Role, string> = { student: '#1F6FB2', teacher: '#12866F', parent: '#A8324A', admin: c.navy };
const HOME: Record<Role, string> = { student: '/student', teacher: '/teacher', parent: '/parent', admin: '/admin' };

/** Signs in as a demo role and opens its home screen with a clean back stack. */
export function enter(role: Role) {
  stopVoice();
  useStore.getState().login(DEMO[role]);
  router.dismissTo(HOME[role] as never);
}

export function RoleCards({ onPick, current }: { onPick: (r: Role) => void; current?: Role }) {
  const { t } = useT();
  return (
    <View style={{ gap: 10 }}>
      {(Object.keys(DEMO) as Role[]).map((r) => (
        <Tap key={r} onPress={() => onPick(r)} label={`${t(`role.${r}`)}. ${t(`switch.${r}`)}`} accessibilityState={{ selected: r === current }} style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12, borderRadius: radius.m, borderWidth: r === current ? 2 : 1, borderColor: r === current ? c.gold : c.line, backgroundColor: c.white }}>
          <View style={{ width: 46, height: 46, borderRadius: radius.m, backgroundColor: ROLE_COLOR[r], alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={ROLE_ICON[r]} color={c.white} size={25} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt v="h3" color={c.deep}>{t(`role.${r}`)}</Txt>
            <Txt v="small" color={c.muted}>{t(`switch.${r}`)}</Txt>
          </View>
          {r === current ? <Tag text={t('switch.current')} tone="gold" /> : <Icon name="chevron-right" color={c.muted} />}
        </Tap>
      ))}
    </View>
  );
}

export function ResetBox() {
  const { t } = useT();
  const reset = useStore((s) => s.reset);
  const [step, setStep] = useState<'idle' | 'ask' | 'done'>('idle');
  if (step === 'done') return <Notice tone="good" title={t('reset.done')} />;
  if (step === 'idle') return <Btn kind="outline" icon="restore" title={t('reset.title')} onPress={() => setStep('ask')} />;
  return (
    <View style={{ gap: 12 }}>
      <Notice tone="warn" title={t('reset.title')} text={t('reset.text')} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn kind="outline" title={t('cancel')} onPress={() => setStep('idle')} style={{ flex: 1 }} />
        <Btn kind="danger" icon="restore" title={t('reset.do')} onPress={() => { stopVoice(); reset(); setStep('done'); }} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

export function RoleSwitcher({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT();
  const me = useMe();
  return (
    <Sheet open={open} onClose={onClose} title={t('switch.title')}>
      <Txt v="small">{t('switch.text')}</Txt>
      <RoleCards current={me?.role} onPick={(r) => { onClose(); enter(r); }} />
      {open && <ResetBox />}
    </Sheet>
  );
}
