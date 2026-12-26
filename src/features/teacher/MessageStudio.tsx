import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import type { L } from '@/content';
import { DEMO } from '@/domain/seed';
import { useT } from '@/i18n';
import { draftMessage, type MessageTone } from '@/services/ai/assistants';
import { wait } from '@/services/mockApi';
import { useAttempts, useMe, useStore } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Avatar, Btn, Card, Choice, Cols, Empty, Field, Icon, Notice, Reveal, Row, Sheet, Tap, Txt } from '@/ui/kit';

import { ClassPicker, Labelled, Working } from './parts';

export function MessageStudio() {
  const { t, l, lang } = useT();
  const me = useMe()!;
  const users = useStore((s) => s.users);
  const attempts = useAttempts();
  const [kid, setKid] = useState<string>(DEMO.student);
  const [tone, setTone] = useState<MessageTone>('progress');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<L | null>(null);
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(false);
  const [cid, setCid] = useState('6a');
  const child = users.find((u) => u.id === kid) ?? users.find((u) => u.role === 'student')!;
  const parent = users.find((u) => u.childId === child.id);
  const make = async () => {
    if (!parent) return;
    setBusy(true);
    setSent(false);
    await wait(1200);
    useStore.getState().countAi('message');
    setDraft(draftMessage(tone, child, parent, attempts));
    setBusy(false);
  };
  // A hand-edited text is sent as written in both languages.
  const type = (v: string) => setDraft({ tr: v, en: v });
  const send = () => {
    if (!draft || !parent) return;
    useStore.getState().sendMessage(me.id, parent.id, draft);
    setDraft(null);
    setSent(true);
  };
  return (
    <Cols ratio={[1, 1.5]}>
      <Card style={{ gap: 18 }}>
        <Labelled label={t('msg.child')}>
          <Tap onPress={() => setOpen(true)} label={`${t('msg.child')}: ${child.name}`} style={{ minHeight: 56, borderRadius: radius.m, borderWidth: 1, borderColor: '#BFCAD2', paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar name={child.name} size={34} />
            <Txt color={c.deep} style={{ flex: 1 }}>{child.name}</Txt>
            <Icon name="chevron-down" color={c.muted} />
          </Tap>
        </Labelled>
        <Labelled label={t('msg.tone')}><Choice value={tone} onChange={setTone} options={(['progress', 'support', 'homework'] as const).map((k) => ({ id: k, label: t(`msg.${k}`) }))} /></Labelled>
        <Btn icon="creation" title={t('msg.draft')} loading={busy} disabled={!parent} onPress={make} />
      </Card>
      <Reveal when={busy ? 'busy' : draft ? 'done' : sent ? 'sent' : null}>
        {busy ? <Working text={t('studio.busyMsg')} /> : draft && parent ? (
          <Card style={{ gap: 14 }}>
            <Txt v="label" color={c.muted}>{t('msg.to', { x: parent.name })}</Txt>
            <Field key={lang} label={t('msg.text')} value={l(draft)} onChangeText={type} multiline style={{ minHeight: 160 }} />
            <Btn icon="send" title={t('send')} disabled={!l(draft).trim()} onPress={send} />
          </Card>
        ) : sent && parent ? (
          <Notice tone="good" title={t('msg.sent')} text={t('msg.sentText', { x: parent.name })} action={t('msg.openThread')} onAction={() => router.push(`/messages?to=${parent.id}`)} />
        ) : <Empty icon="email-edit-outline" title={t('te.q.msg')} text={t('studio.text')} />}
      </Reveal>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('msg.child')}>
        <ClassPicker value={cid} onChange={setCid} />
        <View>{users.filter((u) => u.role === 'student' && u.classId === cid).map((u, i, all) => <Row key={u.id} last={i === all.length - 1} left={<Avatar name={u.name} size={36} />} title={u.name} right={u.id === kid ? <Icon name="check" color={c.good} /> : undefined} onPress={() => { setKid(u.id); setDraft(null); setSent(false); setOpen(false); }} />)}</View>
      </Sheet>
    </Cols>
  );
}
