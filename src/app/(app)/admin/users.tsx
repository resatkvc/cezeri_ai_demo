import React, { useState } from 'react';
import { Switch, View } from 'react-native';

import { getSubject, subjects, type SubjectId } from '@/content';
import type { Role, User } from '@/domain/types';
import { useT } from '@/i18n';
import { fold } from '@/services/ai/tutor';
import { classes, useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Avatar, Btn, Card, Choice, Empty, Field, Notice, Page, Row, Sheet, Txt } from '@/ui/kit';
import { ROLE_COLOR } from '@/ui/RoleSwitcher';

const STEP = 12;

export default function Users() {
  const { t, l } = useT();
  const { users, toggleUser } = useStore();
  const [role, setRole] = useState<Exclude<Role, 'admin'>>('student');
  const [q, setQ] = useState('');
  const [max, setMax] = useState(STEP);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState<User | null>(null);
  const list = users.filter((u) => u.role === role && fold(`${u.name} ${u.email}`).includes(fold(q.trim())));
  const about = (u: User) => [u.classId ? classes.find((k) => k.id === u.classId)?.name : u.subjectId ? l(getSubject(u.subjectId).title) : u.childId ? t('chat.parentOf', { x: users.find((k) => k.id === u.childId)?.name ?? '' }) : '', u.email].filter(Boolean).join(', ');
  return (
    <Page narrow>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt v="h1">{t('us.t')}</Txt>
        <Btn small icon="account-plus-outline" title={t('us.add')} onPress={() => { setAdded(null); setAdding(true); }} />
      </View>
      {added && <Notice tone="good" title={t('us.ok', { x: added.name })} />}
      <Choice value={role} onChange={(r) => { setRole(r); setMax(STEP); }} options={(['student', 'teacher', 'parent'] as const).map((r) => ({ id: r, label: `${t(`role.${r}`)} (${users.filter((u) => u.role === r).length})` }))} />
      <Field label={t('us.search')} value={q} onChangeText={(v) => { setQ(v); setMax(STEP); }} autoCapitalize="none" autoCorrect={false} />
      <Txt v="small" color={c.muted}>{t('us.info')}</Txt>
      {list.length ? (
        <Card pad={4} style={{ paddingHorizontal: 18 }}>
          {list.slice(0, max).map((u, i, all) => (
            <Row
              key={u.id}
              last={i === all.length - 1}
              left={<Avatar name={u.name} color={u.active ? ROLE_COLOR[u.role] : '#8799A5'} />}
              title={u.name}
              sub={about(u)}
              right={
                <View style={{ alignItems: 'center', gap: 2, minWidth: 74 }}>
                  <Switch accessibilityLabel={t('us.toggle', { x: u.name })} value={u.active} onValueChange={() => toggleUser(u.id)} trackColor={{ true: c.good, false: '#B9C4CC' }} thumbColor={c.white} />
                  <Txt v="small" color={u.active ? c.good : c.bad}>{t(u.active ? 'us.active' : 'us.paused')}</Txt>
                </View>
              }
            />
          ))}
        </Card>
      ) : <Empty icon="account-search-outline" title={t('us.none')} text={t('us.noneText')} />}
      {list.length > max && <Btn kind="outline" title={t('us.more', { n: Math.min(STEP, list.length - max) })} onPress={() => setMax(max + STEP)} />}
      {adding && <AddUser onClose={() => setAdding(false)} onDone={(u) => { setAdded(u); setAdding(false); setQ(''); setRole(u.role as typeof role); }} />}
    </Page>
  );
}

function AddUser({ onClose, onDone }: { onClose: () => void; onDone: (u: User) => void }) {
  const { t, l } = useT();
  const { users, addUser } = useStore();
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cid, setCid] = useState('6a');
  const [sub, setSub] = useState<SubjectId>('math');
  const [tried, setTried] = useState(false);
  const mail = email.trim().toLowerCase();
  const badName = name.trim().split(/\s+/).length < 2;
  const badMail = !/^\S+@\S+\.\S+$/.test(mail) ? t('us.errMail') : users.some((u) => u.email === mail) ? t('us.errDup') : undefined;
  const save = () => {
    setTried(true);
    if (badName || badMail) return;
    onDone(addUser({ name: name.trim(), email: mail, role, ...(role === 'student' ? { classId: cid } : { subjectId: sub }) }));
  };
  return (
    <Sheet open onClose={onClose} title={t('us.add')}>
      <Notice tone="navy" title={t('us.fake')} />
      <Choice value={role} onChange={setRole} options={(['student', 'teacher'] as const).map((r) => ({ id: r, label: t(`role.${r}`) }))} />
      <Field label={t('us.name')} value={name} onChangeText={setName} error={tried && badName ? t('us.errName') : undefined} />
      <Field label={t('us.email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={tried ? badMail : undefined} />
      <Txt v="label" color={c.deep}>{t(role === 'student' ? 'us.class' : 'us.subject')}</Txt>
      {role === 'student' ? <Choice value={cid} onChange={setCid} options={classes.map((k) => ({ id: k.id, label: k.name }))} /> : <Choice value={sub} onChange={setSub} options={subjects.map((s) => ({ id: s.id, label: l(s.title) }))} />}
      <Btn icon="account-plus-outline" title={t('us.add')} onPress={save} />
    </Sheet>
  );
}
