import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/i18n';
import { api } from '@/services/mockApi';
import { c, radius } from '@/theme/tokens';
import { Blueprint, Logo } from '@/ui/brand';
import { KeyboardRoom, dragCloses } from '@/ui/keyboard';
import { Btn, Field, Notice, Txt } from '@/ui/kit';

export default function Forgot() {
  const { t } = useT();
  const inset = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'form' | 'busy' | 'bad' | 'ok'>('form');
  const send = async () => {
    setState('busy');
    try {
      await api.resetPassword(email);
      setState('ok');
    } catch {
      setState('bad');
    }
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/login'));
  return (
    <Blueprint gears style={{ flex: 1 }}>
      <KeyboardRoom style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" {...dragCloses} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20, paddingTop: inset.top + 20 }}>
        <View style={{ width: '100%', maxWidth: 460, alignSelf: 'center', gap: 24 }}>
          <Logo size={42} />
          <View style={{ backgroundColor: c.white, borderRadius: radius.l, padding: 24, gap: 16 }}>
            <Txt v="h1">{t('forgot.title')}</Txt>
            {state === 'ok' ? (
              <Notice tone="good" title={t('forgot.ok')} text={t('forgot.okText', { email: email.trim() })} />
            ) : (
              <>
                <Txt>{t('forgot.text')}</Txt>
                <Field label={t('login.email')} value={email} onChangeText={(v) => { setEmail(v); setState('form'); }} keyboardType="email-address" autoCapitalize="none" placeholder="halil@cezeri.demo" error={state === 'bad' ? t('err.email') : undefined} onSubmitEditing={send} />
                <Btn full title={t('forgot.do')} loading={state === 'busy'} onPress={send} />
              </>
            )}
            <Btn full kind={state === 'ok' ? 'gold' : 'ghost'} title={t('forgot.back')} onPress={back} />
          </View>
        </View>
      </ScrollView>
      </KeyboardRoom>
    </Blueprint>
  );
}
