import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Platform, ScrollView, Text, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Role, User } from '@/domain/types';
import { useT, type Key } from '@/i18n';
import { ApiError, DEMO_OTP, api } from '@/services/mockApi';
import { useStore } from '@/store';
import { c, font, radius } from '@/theme/tokens';
import { Logo, Slogan, TeamPhoto } from '@/ui/brand';
import { Btn, Field, Icon, IconBtn, Notice, Tap, Txt, useWide } from '@/ui/kit';
import { KeyboardRoom, dragCloses } from '@/ui/keyboard';
import { ROLE_ICON } from '@/ui/roles';
import { LangSwitch, homeOf } from '@/ui/shell';

const ROLES: Role[] = ['student', 'teacher', 'parent', 'admin'];
type Problem = { code: ApiError['code']; owner?: Role };

export default function Login() {
  const { t } = useT();
  const wide = useWide();
  const inset = useSafeAreaInsets();
  const users = useStore((s) => s.users);
  const [role, setRole] = useState<Role>('student');
  const [phone, setPhone] = useState(false);
  const [f, setF] = useState({ name: '', password: '', phone: '', code: '' });
  const [show, setShow] = useState(false);
  const [otpUser, setOtpUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState<Problem | null>(null);
  const secret = useRef<TextInputInstance>(null);
  const put = (k: keyof typeof f) => (v: string) => {
    setBad(null);
    setF((x) => ({ ...x, [k]: v }));
  };
  const pick = (r: Role) => {
    setRole(r);
    setBad(null);
    setOtpUser(null);
  };
  const open = (u: User) => {
    useStore.getState().login(u.id);
    router.replace(homeOf(u.role) as never);
  };
  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setBad(null);
    try {
      if (!phone) open(await api.login(users, role, f.name, f.password));
      else if (!otpUser) setOtpUser(await api.requestOtp(users, role, f.phone));
      else {
        await api.verifyOtp(f.code);
        open(otpUser);
      }
    } catch (e) {
      setBad(e instanceof ApiError ? { code: e.code, owner: e.owner } : { code: 'credentials' });
    } finally {
      setBusy(false);
    }
  };
  const other = bad?.owner;

  const form = (
    <View style={{ gap: 20, width: '100%', maxWidth: 460, alignSelf: 'center' }}>
      <View style={{ gap: 4 }}>
        {Platform.OS === 'web' && <Txt v="label" color={c.goldInk}>{t('login.campus')}</Txt>}
        <Txt v="display" heading>{t('login.title')}</Txt>
        <Txt>{t('login.sub')}</Txt>
      </View>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 8 }}>
        {ROLES.map((r) => {
          const on = r === role;
          return (
            <Tap key={r} accessibilityRole="tab" accessibilityState={{ selected: on }} label={t(`login.as.${r}`)} onPress={() => pick(r)} style={{ flex: 1, alignItems: 'center', gap: 5, paddingVertical: 11, borderRadius: radius.m, borderWidth: 1, borderColor: on ? c.navy : c.line, backgroundColor: on ? c.navy : c.white }}>
              <Icon name={ROLE_ICON[r]} size={24} color={on ? c.goldBright : c.muted} />
              <Text numberOfLines={1} style={{ fontFamily: on ? font.bold : font.semi, fontSize: 14, color: on ? c.white : c.deep }}>{t(`login.role.${r}`)}</Text>
            </Tap>
          );
        })}
      </View>
      <View style={{ gap: 14 }}>
        {!phone && (
          <>
            <Field label={t(role === 'student' ? 'login.id' : 'login.email')} value={f.name} onChangeText={put('name')} keyboardType={role === 'student' ? 'default' : 'email-address'} autoCapitalize="none" autoCorrect={false} autoComplete={Platform.OS === 'web' ? 'username' : 'off'} textContentType="none" returnKeyType="next" onSubmitEditing={() => secret.current?.focus()} submitBehavior="submit" />
            <View>
              {/* This content type keeps iOS from offering to save a demo password over the first lesson. */}
              <Field ref={secret} label={t('login.password')} value={f.password} onChangeText={put('password')} secureTextEntry={!show} textContentType="oneTimeCode" autoCapitalize="none" autoCorrect={false} returnKeyType="go" onSubmitEditing={submit} style={{ paddingRight: 54 }} />
              <View style={{ position: 'absolute', right: 4, top: 27 }}>
                <IconBtn icon={show ? 'eye-off-outline' : 'eye-outline'} label={t(show ? 'login.hide' : 'login.show')} onPress={() => setShow(!show)} />
              </View>
            </View>
          </>
        )}
        {phone && !otpUser && <Field label={t('login.phone')} value={f.phone} onChangeText={put('phone')} keyboardType="phone-pad" placeholder="5xx xxx xx xx" onSubmitEditing={submit} />}
        {phone && otpUser && (
          <>
            <Notice tone="navy" title={t('login.codeInfo', { code: DEMO_OTP })} action={t('login.otherPhone')} onAction={() => { setOtpUser(null); setBad(null); }} />
            <Field label={t('login.code')} value={f.code} onChangeText={put('code')} keyboardType="number-pad" maxLength={6} onSubmitEditing={submit} autoFocus />
          </>
        )}
        {bad && (other ? (
          <Notice tone="bad" title={t('err.role', { x: t(`login.role.${role}`) })} text={t('err.roleText', { x: t(`login.role.${other}`) })} action={t('err.roleDo', { x: t(`login.role.${other}`) })} onAction={() => pick(other)} />
        ) : (
          <Notice tone="bad" title={t(`err.${bad.code}` as Key)} />
        ))}
        <Btn full loading={busy} title={t(!phone ? 'login.do' : otpUser ? 'login.verify' : 'login.sendCode')} onPress={submit} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <Tap onPress={() => { setPhone(!phone); setOtpUser(null); setBad(null); }} label={t(phone ? 'login.withPassword' : 'login.withPhone')} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Txt v="label" color={c.goldInk}>{t(phone ? 'login.withPassword' : 'login.withPhone')}</Txt>
          </Tap>
          <Tap onPress={() => router.push('/forgot')} label={t('login.forgot')} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Txt v="label" color={c.goldInk}>{t('login.forgot')}</Txt>
          </Tap>
        </View>
      </View>
    </View>
  );

  if (wide)
    return (
      <KeyboardRoom style={{ flex: 1, flexDirection: 'row', backgroundColor: c.cream }}>
        <View style={{ flex: 1, backgroundColor: c.deep, justifyContent: 'space-between' }}>
          <View style={{ padding: 44, paddingBottom: 12 }}><Home><Logo size={46} /></Home></View>
          <TeamPhoto blend label={t('login.team')} style={{ width: '100%', aspectRatio: 1.5 }} />
          <View style={{ gap: 14, padding: 44, paddingTop: 12 }}>
            <Slogan size={30} />
            <Txt v="small" color={c.onNavySoft}>Cezeri AI v.01</Txt>
          </View>
        </View>
        <ScrollView style={{ flex: 1.05 }} contentContainerStyle={{ flexGrow: 1, padding: 44 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'flex-end' }}><LangSwitch /></View>
          <View style={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 24 }}>{form}</View>
        </ScrollView>
      </KeyboardRoom>
    );
  return (
    <KeyboardRoom style={{ flex: 1, backgroundColor: c.deep }}>
      <ScrollView keyboardShouldPersistTaps="handled" {...dragCloses} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ backgroundColor: c.deep, paddingTop: inset.top + 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 }}>
            <Home><Logo size={38} /></Home>
            <LangSwitch dark />
          </View>
          <View style={{ paddingHorizontal: 20, paddingTop: 18 }}><Slogan size={21} /></View>
          <TeamPhoto blend label={t('login.team')} style={{ width: '100%', aspectRatio: 1.9 }} />
        </View>
        <View style={{ flex: 1, backgroundColor: c.cream, borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l, marginTop: -30, padding: 22, paddingBottom: inset.bottom + 30 }}>{form}</View>
      </ScrollView>
      {/* Keeps the clock and battery readable when the page is scrolled. */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: inset.top, backgroundColor: c.deep }} />
    </KeyboardRoom>
  );
}

/** In a browser the logo leads back to the product site. */
const Home = ({ children }: { children: React.ReactElement }) => (Platform.OS === 'web' ? <Tap accessibilityRole="link" label="Cezeri AI" onPress={() => router.replace('/')} style={{ alignSelf: 'flex-start' }}>{children}</Tap> : children);
