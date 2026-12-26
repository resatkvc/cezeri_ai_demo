import React, { useState } from 'react';
import { View } from 'react-native';

import type { Role } from '@/domain/types';
import { useT } from '@/i18n';
import { stopVoice } from '@/services/voice';
import { useStore } from '@/store';
import { c } from '@/theme/tokens';

import { Btn, Notice } from './kit';

export const ROLE_ICON: Record<Role, string> = { student: 'school', teacher: 'human-male-board', parent: 'account-heart', admin: 'domain' };
export const ROLE_COLOR: Record<Role, string> = { student: '#1F6FB2', teacher: '#12866F', parent: '#A8324A', admin: c.navy };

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
