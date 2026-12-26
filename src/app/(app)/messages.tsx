import { Redirect, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type ScrollViewInstance } from 'react-native';

import { getSubject } from '@/content';
import type { User } from '@/domain/types';
import { useT } from '@/i18n';
import { useMe, useStore } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Avatar, Btn, Empty, Field, IconBtn, Row, Sheet, Txt, useWide } from '@/ui/kit';

export default function Messages() {
  const { t, l, ago } = useT();
  const wide = useWide();
  const { to } = useLocalSearchParams<{ to?: string }>();
  const me = useMe()!;
  const { users, messages } = useStore();
  const [picking, setPicking] = useState(false);
  const [q, setQ] = useState('');
  if (me.role !== 'teacher' && me.role !== 'parent') return <Redirect href="/" />;

  const about = (u: User) => (u.role === 'parent' ? t('chat.parentOf', { x: users.find((k) => k.id === u.childId)?.name ?? '' }) : u.subjectId ? t('chat.teacherOf', { x: l(getSubject(u.subjectId).title) }) : t(`role.${u.role}`));
  const mine = messages.filter((m) => m.from === me.id || m.to === me.id).sort((a, b) => b.at - a.at);
  const others = [...new Set(mine.map((m) => (m.from === me.id ? m.to : m.from)))];
  const people = users.filter((u) => u.role === (me.role === 'teacher' ? 'parent' : 'teacher') && u.active);
  const other = users.find((u) => u.id === to && people.includes(u));
  const open = (id: string) => (wide || other ? router.setParams({ to: id }) : router.push(`/messages?to=${id}`));

  const list = (
    <View style={{ flex: wide ? undefined : 1, width: wide ? 360 : undefined, borderRightWidth: wide ? 1 : 0, borderColor: c.line, backgroundColor: wide ? c.white : c.cream }}>
      <ScrollView contentContainerStyle={{ padding: 18, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <Txt v="h1">{t('chat.t')}</Txt>
          <Btn small icon="plus" title={t('chat.new')} onPress={() => setPicking(true)} />
        </View>
        <Txt v="small" color={c.muted}>{t('chat.info')}</Txt>
        {!others.length && <Empty icon="message-text-outline" title={t('chat.none')} text={t('chat.noneText')} action={t('chat.new')} onAction={() => setPicking(true)} />}
        <View>
          {others.map((id, i) => {
            const u = users.find((k) => k.id === id);
            const last = mine.find((m) => m.from === id || m.to === id)!;
            const unread = mine.filter((m) => m.from === id && !m.read).length;
            if (!u) return null;
            return <Row key={id} last={i === others.length - 1} left={<Avatar name={u.name} color={id === to ? '#7E5A12' : undefined} />} title={u.name} sub={`${about(u)}\n${l(last.text).slice(0, 54)}${l(last.text).length > 54 ? '…' : ''}\n${ago(last.at)}`} right={unread ? <View accessibilityLabel={t('chat.unread')} style={{ minWidth: 24, height: 24, borderRadius: 12, backgroundColor: c.goldBright, alignItems: 'center', justifyContent: 'center' }}><Txt v="label" color={c.deep}>{String(unread)}</Txt></View> : undefined} onPress={() => open(id)} />;
          })}
        </View>
      </ScrollView>
      <Sheet open={picking} onClose={() => setPicking(false)} title={t('chat.new')}>
        <Field label={t('cls.search')} value={q} onChangeText={setQ} />
        <View>
          {people.filter((u) => `${u.name} ${about(u)}`.toLocaleLowerCase('tr').includes(q.trim().toLocaleLowerCase('tr'))).slice(0, 12).map((u, i, all) => <Row key={u.id} last={i === all.length - 1} left={<Avatar name={u.name} size={38} />} title={u.name} sub={about(u)} onPress={() => { setPicking(false); open(u.id); }} />)}
        </View>
      </Sheet>
    </View>
  );
  if (!wide) return other ? <Thread key={other.id} me={me} other={other} about={about(other)} /> : list;
  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      {list}
      {other ? <Thread key={other.id} me={me} other={other} about={about(other)} /> : <View style={{ flex: 1, justifyContent: 'center', padding: 32 }}><Empty icon="message-text-outline" title={t('chat.pick')} text={t('chat.pickText')} /></View>}
    </View>
  );
}

function Thread({ me, other, about }: { me: User; other: User; about: string }) {
  const { t, l, date, time } = useT();
  const all = useStore((s) => s.messages);
  const { sendMessage, readMessages } = useStore.getState();
  const [text, setText] = useState('');
  const box = useRef<ScrollViewInstance>(null);
  const list = all.filter((m) => (m.from === me.id && m.to === other.id) || (m.from === other.id && m.to === me.id)).sort((a, b) => a.at - b.at);
  useEffect(() => readMessages(me.id, other.id), [me.id, other.id, list.length, readMessages]);
  const send = () => {
    const v = text.trim();
    if (!v) return;
    sendMessage(me.id, other.id, { tr: v, en: v });
    setText('');
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={60} style={{ flex: 1, backgroundColor: c.cream }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, backgroundColor: c.white, borderBottomWidth: 1, borderColor: c.line }}>
        <Avatar name={other.name} />
        <View style={{ flex: 1 }}><Txt v="h3" color={c.deep}>{other.name}</Txt><Txt v="small" color={c.muted}>{about}</Txt></View>
      </View>
      <ScrollView ref={box} onContentSizeChange={() => box.current?.scrollToEnd({ animated: false })} contentContainerStyle={{ padding: 18, gap: 10, flexGrow: 1, justifyContent: 'flex-end' }}>
        {!list.length && <Txt center color={c.muted}>{t('chat.start')}</Txt>}
        {list.map((m) => {
          const own = m.from === me.id;
          return (
            <View key={m.id} style={{ alignSelf: own ? 'flex-end' : 'flex-start', maxWidth: '82%', backgroundColor: own ? c.navy : c.white, borderWidth: own ? 0 : 1, borderColor: c.line, borderRadius: radius.l, borderBottomRightRadius: own ? 5 : radius.l, borderBottomLeftRadius: own ? radius.l : 5, padding: 13, gap: 5 }}>
              <Txt color={own ? c.white : c.ink}>{l(m.text)}</Txt>
              <Txt v="small" color={own ? c.onNavySoft : c.muted}>{`${date(m.at)}, ${time(m.at)}`}</Txt>
            </View>
          );
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', padding: 12, backgroundColor: c.white, borderTopWidth: 1, borderColor: c.line }}>
        <View style={{ flex: 1 }}><Field label={t('chat.ph')} value={text} onChangeText={setText} onSubmitEditing={send} submitBehavior="submit" returnKeyType="send" /></View>
        <IconBtn icon="send" size={50} label={t('send')} bg={c.navy} color={c.white} disabled={!text.trim()} onPress={send} />
      </View>
    </KeyboardAvoidingView>
  );
}
