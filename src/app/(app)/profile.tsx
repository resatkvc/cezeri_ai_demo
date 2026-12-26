import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { getSubject } from '@/content';
import { ownsPackage, packages } from '@/domain/packages';
import { BadgeWall, LevelBar } from '@/features/insight/parts';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { classes, useMe, useStore } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Avatar, Btn, Card, Cols, Icon, Page, Row, Tag, Txt } from '@/ui/kit';
import { ROLE_COLOR } from '@/ui/RoleSwitcher';
import { NAV } from '@/ui/shell';

export default function Profile() {
  const { t, l } = useT();
  const me = useMe()!;
  const { users, purchases, logout } = useStore();
  const student = me.role === 'student' ? me : users.find((u) => u.id === me.childId);
  const x = useLearner(student?.id ?? '');
  const owned = student ? packages.filter((p) => ownsPackage(p.id, purchases, student.id)) : [];
  const facts: [string, string, string][] = [
    ...(me.classId ? [['google-classroom', t('profile.class'), classes.find((k) => k.id === me.classId)!.name] as [string, string, string]] : []),
    ...(me.number ? [['card-account-details-outline', t('profile.number'), me.number] as [string, string, string]] : []),
    ...(me.role === 'parent' && student ? [['account-child-outline', t('profile.child'), student.name] as [string, string, string]] : []),
    ...(me.subjectId ? [['book-outline', t('profile.subject'), l(getSubject(me.subjectId).title)] as [string, string, string]] : []),
    ['email-outline', t('profile.email'), me.email],
  ];
  const info = (
    <>
      <Card pad={6} style={{ paddingHorizontal: 18 }}>
        {facts.map(([icon, k, v], i) => <Row key={k} last={i === facts.length - 1} left={<Icon name={icon} color={c.muted} />} title={v} sub={k} />)}
      </Card>
      {student && (
        <Card style={{ gap: 12 }}>
          <Txt v="h2">{t('profile.packages')}</Txt>
          {owned.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{owned.map((p) => <Tag key={p.id} text={l(p.title)} icon={p.icon} tone="gold" />)}</View> : <Txt>{t('profile.noPackages')}</Txt>}
        </Card>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {/* Phones have no sidebar, so the secondary pages are reached from here. */}
        {NAV[me.role].more.map((k) => <Btn key={k.href} kind="outline" icon={k.icon} title={t(k.key)} onPress={() => router.push(k.href as never)} style={{ flexGrow: 1 }} />)}
        <Btn kind="outline" icon="cog-outline" title={t('nav.settings')} onPress={() => router.push('/settings')} style={{ flexGrow: 1 }} />
        <Btn kind="danger" icon="logout" title={t('profile.logout')} onPress={() => { logout(); router.replace('/login'); }} style={{ flexGrow: 1 }} />
      </View>
    </>
  );
  return (
    <Page narrow={me.role !== 'student'}>
      <Blueprint style={{ borderRadius: radius.l, padding: 24, flexDirection: 'row', gap: 18, alignItems: 'center' }}>
        <Avatar name={me.name} size={76} color={ROLE_COLOR[me.role]} />
        <View style={{ flex: 1, gap: 7 }}>
          <Txt v="h1" color={c.white}>{me.name}</Txt>
          <Txt v="label" color={c.goldBright}>{t(`role.${me.role}`)}</Txt>
          {me.role === 'student' && <LevelBar x={x} dark />}
        </View>
      </Blueprint>
      {me.role === 'student' ? <Cols>{info}<BadgeWall x={x} /></Cols> : info}
    </Page>
  );
}
