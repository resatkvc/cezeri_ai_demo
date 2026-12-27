import { router, usePathname } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP } from '@/brand';
import type { Role } from '@/domain/types';
import { useT } from '@/i18n';
import { stopVoice } from '@/services/voice';
import { useMe, useStore } from '@/store';
import { c, font, radius } from '@/theme/tokens';

import { Avatar, Icon, IconBtn, Tap, Txt, useWide } from './kit';
import { Logo } from './brand';
import { KeyboardRoom, useKeyboardUp } from './keyboard';
import { AccountMenu, type MenuItem as Item } from './AccountMenu';

export const NAV: Record<Role, { main: Item[]; more: Item[] }> = {
  student: {
    main: [{ href: '/student', key: 'nav.home', icon: 'home-variant' }, { href: '/student/courses', key: 'nav.courses', icon: 'book-open-page-variant' }, { href: '/tutor', key: 'nav.tutor', icon: 'human-male-board' }, { href: '/student/tasks', key: 'nav.tasks', icon: 'clipboard-check' }, { href: '/student/progress', key: 'nav.progress', icon: 'chart-line' }],
    more: [{ href: '/market', key: 'nav.market', icon: 'package-variant' }],
  },
  teacher: {
    main: [{ href: '/teacher', key: 'nav.home', icon: 'home-variant' }, { href: '/teacher/classes', key: 'nav.classes', icon: 'account-group' }, { href: '/teacher/studio', key: 'nav.studio', icon: 'creation' }, { href: '/teacher/tasks', key: 'nav.assignments', icon: 'clipboard-text' }, { href: '/messages', key: 'nav.messages', icon: 'message-text' }],
    more: [{ href: '/teacher/docs', key: 'nav.docs', icon: 'file-document-multiple' }],
  },
  parent: {
    main: [{ href: '/parent', key: 'nav.home', icon: 'home-variant' }, { href: '/parent/progress', key: 'nav.progress', icon: 'chart-line' }, { href: '/parent/assistant', key: 'nav.assistant', icon: 'human-male-board' }, { href: '/parent/results', key: 'nav.results', icon: 'clipboard-check' }, { href: '/messages', key: 'nav.messages', icon: 'message-text' }],
    more: [{ href: '/market', key: 'nav.market', icon: 'package-variant' }],
  },
  admin: {
    main: [{ href: '/admin', key: 'nav.home', icon: 'view-dashboard' }, { href: '/admin/users', key: 'nav.users', icon: 'account-cog' }, { href: '/admin/content', key: 'nav.content', icon: 'bookshelf' }, { href: '/admin/reports', key: 'nav.reports', icon: 'finance' }],
    more: [],
  },
};
const ACCOUNT: Item[] = [{ href: '/profile', key: 'nav.profile', icon: 'account-circle' }, { href: '/settings', key: 'nav.settings', icon: 'cog' }];
/** Icons without an outline twin in the set. */
const SOLID_ONLY = new Set(['human-male-board', 'chart-line', 'creation', 'finance', 'bookshelf']);
export const homeOf = (r: Role) => NAV[r].main[0].href;

/** Where the app itself begins: the own home page, the sign-in page or, on the first start, the introduction. */
export const firstPage = () => {
  const st = useStore.getState();
  const me = st.users.find((u) => u.id === st.userId);
  return me ? homeOf(me.role) : st.onboarded ? '/login' : '/onboarding';
};

const go = (href: string) => {
  stopVoice();
  router.navigate(href as never);
};
/** One step back, or home when the page was opened from a link. */
export const goBack = (r: Role) => {
  stopVoice();
  if (router.canGoBack()) router.back();
  else router.replace(homeOf(r) as never);
};
/** The classroom needs the whole phone screen: it has its own header and no tab bar. */
const isRoom = (path: string) => /^\/tutor\/./.test(path);
const isOn = (path: string, href: string, all: Item[]) => path === href || (path.startsWith(`${href}/`) && !all.some((x) => x.href !== href && x.href.length > href.length && path.startsWith(x.href)));

export function LangSwitch({ dark }: { dark?: boolean }) {
  const { lang, t } = useT();
  const setLang = useStore((s) => s.setLang);
  return (
    <Tap
      label={t('shell.lang')}
      onPress={() => {
        stopVoice();
        setLang(lang === 'tr' ? 'en' : 'tr');
      }}
      style={{ flexDirection: 'row', borderRadius: radius.pill, padding: 3, backgroundColor: dark ? 'rgba(255,255,255,0.14)' : c.mist, minHeight: 40, alignItems: 'center' }}
    >
      {(['tr', 'en'] as const).map((x) => (
        // The key changes with the state: Android draws square corners when a rounded view goes from transparent to a colour.
        <View key={`${x}-${x === lang}`} style={{ paddingHorizontal: 10, height: 34, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: x === lang ? (dark ? c.goldBright : c.navy) : 'transparent' }}>
          <Text style={{ fontFamily: font.bold, fontSize: 14, color: x === lang ? (dark ? c.deep : c.white) : dark ? c.white : c.navy }}>{x.toUpperCase()}</Text>
        </View>
      ))}
    </Tap>
  );
}

/** One small button for the header; the full switch is on the sign-in page and in the settings. */
function LangBtn() {
  const { lang, t } = useT();
  const setLang = useStore((s) => s.setLang);
  return (
    <Tap label={t('shell.lang')} onPress={() => { stopVoice(); setLang(lang === 'tr' ? 'en' : 'tr'); }} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ paddingHorizontal: 7, height: 28, borderRadius: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.45)', justifyContent: 'center' }}>
        <Text style={{ fontFamily: font.bold, fontSize: 14, color: c.white }}>{lang.toUpperCase()}</Text>
      </View>
    </Tap>
  );
}

function Bell() {
  const { t } = useT();
  const me = useMe();
  const n = useStore((s) => s.notices.filter((x) => x.userId === me?.id && !x.read).length);
  return (
    <View>
      <IconBtn icon="bell-outline" label={n ? t('shell.unread', { n }) : t('shell.notices')} onPress={() => go('/notifications')} color={c.white} />
      {n > 0 && (
        <View pointerEvents="none" style={{ position: 'absolute', right: 3, top: 3, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: c.goldBright, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
          <Text style={{ fontFamily: font.bold, fontSize: 12, color: c.deep }}>{n > 9 ? '9+' : n}</Text>
        </View>
      )}
    </View>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const wide = useWide();
  const inset = useSafeAreaInsets();
  const { t } = useT();
  const path = usePathname();
  const me = useMe();
  const { width } = useWindowDimensions();
  const [menu, setMenu] = useState(false);
  const typing = useKeyboardUp();
  if (!me) return null;
  const nav = NAV[me.role];
  const all = [...nav.main, ...nav.more];
  /** Phones have no sidebar, so the menu also lists the secondary pages. */
  const account = [...ACCOUNT, ...(wide ? [] : nav.more)];
  const root = all.some((x) => x.href === path);
  const room = !wide && isRoom(path);

  const side = (it: Item) => {
    const on = isOn(path, it.href, all);
    return (
      <Tap key={it.href} onPress={() => go(it.href)} label={t(it.key)} accessibilityState={{ selected: on }} style={{ flexDirection: 'row', gap: 13, alignItems: 'center', minHeight: 48, paddingHorizontal: 14, borderRadius: radius.m, backgroundColor: on ? c.goldBright : c.deep }}>
        <Icon name={it.icon} color={on ? c.deep : c.onNavySoft} />
        <Text style={{ fontFamily: on ? font.bold : font.semi, fontSize: 16, color: on ? c.deep : c.white }}>{t(it.key)}</Text>
      </Tap>
    );
  };

  return (
    <KeyboardRoom ownClose={room} style={{ flexDirection: wide ? 'row' : 'column', backgroundColor: c.navy }}>
      {wide && (
        <View accessibilityLabel={t('nav.main')} style={{ width: 252, backgroundColor: c.deep, paddingTop: inset.top + 22, paddingBottom: 18 }}>
          <View style={{ paddingHorizontal: 22, paddingBottom: 24 }}>
            <Tap onPress={() => go(homeOf(me.role))} label={t('shell.home')}><Logo size={38} /></Tap>
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 14, gap: 4 }}>
            {nav.main.map(side)}
            <View style={{ height: 1, backgroundColor: c.navyLine, margin: 12 }} />
            {[...nav.more, ...ACCOUNT].map(side)}
          </ScrollView>
          <Txt v="small" color={c.onNavySoft} style={{ paddingHorizontal: 28 }}>{`${APP.name} ${APP.display}`}</Txt>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        {!room && <View style={{ paddingTop: inset.top + (wide ? 10 : 4), paddingBottom: wide ? 10 : 6, paddingLeft: wide ? 24 : 12, paddingRight: wide ? 24 : 8, flexDirection: 'row', alignItems: 'center', gap: wide ? 10 : 4, backgroundColor: c.navy }}>
          {!root && <IconBtn icon="arrow-left" label={t('back')} onPress={() => goBack(me.role)} color={c.white} />}
          {!wide && <Tap onPress={() => go(homeOf(me.role))} label={t('shell.home')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: root ? 4 : 0 }}><Logo size={32} compact={!root && width < 350} /></Tap>}
          <View style={{ flex: 1 }} />
          <LangBtn />
          <Bell />
          <Tap onPress={() => setMenu(true)} label={`${t('shell.account')}: ${me.name}`} style={{ minWidth: 44, minHeight: 44, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' }}>
            <Avatar name={me.name} size={34} color={c.burgundy} />
            {wide && (
              <View>
                <Text style={{ fontFamily: font.bold, fontSize: 15, color: c.white }}>{me.name}</Text>
                <Text style={{ fontFamily: font.regular, fontSize: 13, color: c.onNavySoft }}>{t(`role.${me.role}`)}</Text>
              </View>
            )}
          </Tap>
        </View>}
        <View style={{ flex: 1, backgroundColor: c.cream }}>{children}</View>
        {!wide && !typing && !room && (
          <View accessibilityLabel={t('nav.main')} accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: c.white, borderTopWidth: 1, borderTopColor: c.line, paddingBottom: Math.max(inset.bottom, 6), paddingTop: 6 }}>
            {nav.main.map((it) => {
              const on = isOn(path, it.href, all);
              return (
                <Tap key={it.href} accessibilityRole="tab" accessibilityState={{ selected: on }} label={t(it.key)} onPress={() => go(it.href)} style={{ flex: 1, alignItems: 'center', gap: 3, minHeight: 50, justifyContent: 'center' }}>
                  <View key={String(on)} style={{ paddingHorizontal: 16, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: on ? c.goldBright : 'transparent' }}>
                    <Icon name={on || SOLID_ONLY.has(it.icon) ? it.icon : `${it.icon}-outline`} color={on ? c.deep : c.muted} size={23} />
                  </View>
                  <Text numberOfLines={1} style={{ fontFamily: on ? font.bold : font.semi, fontSize: 12, color: on ? c.deep : c.muted }}>{t(it.key)}</Text>
                </Tap>
              );
            })}
          </View>
        )}
      </View>
      <AccountMenu open={menu} onClose={() => setMenu(false)} items={account} />
    </KeyboardRoom>
  );
}
