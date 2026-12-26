import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DEMO } from '@/domain/seed';
import type { User } from '@/domain/types';
import { useT, type Key } from '@/i18n';
import { ApiError, DEMO_OTP, api } from '@/services/mockApi';
import { useStore } from '@/store';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, radius } from '@/theme/tokens';
import { Blueprint, Logo } from '@/ui/brand';
import { Avatar, Btn, Choice, Field, IconBtn, Notice, Row, Sheet, Tap, Txt, useWide } from '@/ui/kit';
import { ROLE_COLOR, RoleCards, enter } from '@/ui/RoleSwitcher';
import { LangSwitch, homeOf } from '@/ui/shell';

type Tab = 'number' | 'email' | 'phone';

export default function Login() {
  const { t } = useT();
  const wide = useWide();
  const inset = useSafeAreaInsets();
  const users = useStore((s) => s.users);
  const [tab, setTab] = useState<Tab>('number');
  const [f, setF] = useState({ number: '', email: '', password: '', phone: '', code: '' });
  const [show, setShow] = useState(false);
  const [otpUser, setOtpUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Key | null>(null);
  const [google, setGoogle] = useState(false);
  const put = (k: keyof typeof f) => (v: string) => {
    setErr(null);
    setF((x) => ({ ...x, [k]: v }));
  };
  const open = (u: User) => {
    useStore.getState().login(u.id);
    router.replace(homeOf(u.role) as never);
  };
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setErr(null);
    try {
      await job();
    } catch (e) {
      setErr(`err.${e instanceof ApiError ? e.code : 'credentials'}` as Key);
    } finally {
      setBusy(false);
    }
  };
  const submit = () =>
    run(async () => {
      if (tab === 'number') return open(await api.loginNumber(users, f.number, f.password));
      if (tab === 'email') return open(await api.loginEmail(users, f.email, f.password));
      if (!otpUser) return setOtpUser(await api.requestOtp(users, f.phone));
      await api.verifyOtp(f.code);
      open(otpUser);
    });

  const form = (
    <View style={{ gap: 24, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
      <View style={{ gap: 6 }}>
        <Txt v="display" heading>{t('login.title')}</Txt>
        <Txt>{t('login.sub')}</Txt>
      </View>
      <View style={{ gap: 12 }}>
        <Txt v="h3" color={c.deep}>{t('login.quick')}</Txt>
        <RoleCards onPick={enter} />
      </View>
      <View style={{ gap: 14 }}>
        <Txt v="h3" color={c.deep}>{t('login.or')}</Txt>
        <Choice<Tab> value={tab} onChange={(v) => { setTab(v); setErr(null); setOtpUser(null); }} options={[{ id: 'number', label: t('login.tab.number') }, { id: 'email', label: t('login.tab.email') }, { id: 'phone', label: t('login.tab.phone') }]} />
        {tab === 'number' && <Field label={t('login.number')} value={f.number} onChangeText={put('number')} keyboardType="number-pad" placeholder="6101" />}
        {tab === 'email' && <Field label={t('login.email')} value={f.email} onChangeText={put('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="ogretmen@cezeri.demo" />}
        {tab !== 'phone' && (
          <View>
            <Field label={t('login.password')} value={f.password} onChangeText={put('password')} secureTextEntry={!show} autoCapitalize="none" placeholder="1234" onSubmitEditing={submit} style={{ paddingRight: 54 }} />
            <View style={{ position: 'absolute', right: 4, top: 27 }}>
              <IconBtn icon={show ? 'eye-off-outline' : 'eye-outline'} label={t(show ? 'login.hide' : 'login.show')} onPress={() => setShow(!show)} />
            </View>
          </View>
        )}
        {tab === 'phone' && !otpUser && <Field label={t('login.phone')} value={f.phone} onChangeText={put('phone')} keyboardType="phone-pad" placeholder="555 000 00 01" onSubmitEditing={submit} />}
        {tab === 'phone' && otpUser && (
          <>
            <Notice tone="navy" title={t('login.codeInfo', { code: DEMO_OTP })} action={t('login.otherPhone')} onAction={() => { setOtpUser(null); setErr(null); }} />
            <Field label={t('login.code')} value={f.code} onChangeText={put('code')} keyboardType="number-pad" maxLength={6} onSubmitEditing={submit} autoFocus />
          </>
        )}
        {!(tab === 'phone' && otpUser) && <Txt v="small" color={c.muted}>{t('login.hint', { x: tab === 'number' ? '6101 / 1234' : tab === 'email' ? 'ogretmen@cezeri.demo / 1234' : '555 000 00 01' })}</Txt>}
        {err && <Notice tone="bad" title={t(err)} />}
        <Btn full loading={busy} title={t(tab !== 'phone' ? 'login.do' : otpUser ? 'login.verify' : 'login.sendCode')} onPress={submit} />
        <Btn full kind="outline" icon="google" title={t('login.google')} onPress={() => setGoogle(true)} />
        <Tap onPress={() => router.push('/forgot')} label={t('login.forgot')} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
          <Txt v="label" color={c.goldInk}>{t('login.forgot')}</Txt>
        </Tap>
      </View>
      <Sheet open={google} onClose={() => setGoogle(false)} title={t('login.google.t')}>
        <Notice tone="navy" title={t('login.google.d')} />
        <View>
          {Object.values(DEMO).map((id, i) => {
            const u = users.find((x) => x.id === id)!;
            return <Row key={id} last={i === 3} left={<Avatar name={u.name} color={ROLE_COLOR[u.role]} />} title={u.name} sub={`${u.email}, ${t(`role.${u.role}`)}`} onPress={() => { setGoogle(false); open(u); }} />;
          })}
        </View>
      </Sheet>
    </View>
  );

  if (wide)
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: c.cream }}>
        <Blueprint style={{ flex: 1, padding: 44, justifyContent: 'space-between' }}>
          <Logo size={46} />
          <View style={{ gap: 30 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <TeacherLive id="mizan" size={250} mood="happy" fps={10} />
              <View style={{ marginLeft: -40 }}><TeacherLive id="damla" size={190} mood="happy" fps={10} /></View>
            </View>
            <Txt v="display" color={c.white} style={{ maxWidth: 480 }} heading>{t('login.hero')}</Txt>
          </View>
          <Txt v="small" color={c.onNavySoft}>Cezeri AI v.01</Txt>
        </Blueprint>
        <ScrollView style={{ flex: 1.05 }} contentContainerStyle={{ padding: 44 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'flex-end', marginBottom: 12 }}><LangSwitch /></View>
          {form}
        </ScrollView>
      </View>
    );
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.navy }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <Blueprint style={{ paddingTop: inset.top + 14, paddingHorizontal: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Logo size={38} />
            <LangSwitch dark />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', height: 132, marginTop: 4 }}>
            <TeacherLive id="mizan" size={140} mood="happy" fps={10} bust />
            <TeacherLive id="damla" size={140} mood="happy" fps={10} bust />
          </View>
        </Blueprint>
        <View style={{ flex: 1, backgroundColor: c.cream, borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l, padding: 22, paddingBottom: inset.bottom + 30 }}>{form}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
