import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';

import type { L } from '@/content';
import { useChild } from '@/features/family/useChild';
import { PointList } from '@/features/tutor/Blocks';
import { useT } from '@/i18n';
import { parentAssistant, parentChips, type AssistantReply } from '@/services/ai/assistants';
import { wait } from '@/services/mockApi';
import { allAttempts, useStore } from '@/store';
import { useClock } from '@/teachers/TeacherLive';
import { c, font, radius } from '@/theme/tokens';
import { Appear, Chip, Icon, IconBtn, MathText, Tag, Txt } from '@/ui/kit';

type Item = { id: number; me?: L; reply?: AssistantReply };

export default function Assistant() {
  const { t, l } = useT();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { child, first } = useChild();
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState('');
  const box = useRef<ScrollViewInstance>(null);
  const asked = useRef<string | null>(null);

  const ask = useCallback(async (text: L) => {
    if (!child) return;
    const st = useStore.getState();
    st.countAi('parent');
    setItems((xs) => [...xs, { id: xs.length, me: text }]);
    setBusy(true);
    await wait(900);
    const now = useStore.getState();
    const reply = parentAssistant(text[now.lang], { child, attempts: allAttempts(now), assignments: now.assignments, now: Date.now() });
    setItems((xs) => [...xs, { id: xs.length, reply }]);
    setBusy(false);
  }, [child]);

  // Arriving from a suggestion on the home page asks it right away, once.
  useEffect(() => {
    if (!q || asked.current === q || !(q in parentChips)) return;
    asked.current = q;
    const h = setTimeout(() => void ask(parentChips[q as keyof typeof parentChips]), 0);
    return () => clearTimeout(h);
  }, [q, ask]);

  const send = () => {
    const v = draft.trim();
    if (!v || busy) return;
    setDraft('');
    void ask({ tr: v, en: v });
  };
  const last = [...items].reverse().find((x) => x.reply)?.reply;
  const chips = last ? last.suggestions : Object.values(parentChips);
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={60} style={{ flex: 1 }}>
      <ScrollView ref={box} onContentSizeChange={() => box.current?.scrollToEnd({ animated: true })} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, gap: 14, width: '100%', maxWidth: 760, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <Txt v="h1">{t('as.t')}</Txt>
          <View><Tag text={t('tutor.demo')} tone="gold" /></View>
        </View>
        <Txt>{t('as.text', { name: first })}</Txt>
        <Bubble><Txt color={c.ink}>{t('as.hello', { name: first })}</Txt></Bubble>
        {items.map((x) =>
          x.me ? (
            <View key={x.id} style={{ alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: c.navy, borderRadius: radius.l, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 11 }}><Txt color={c.white}>{l(x.me)}</Txt></View>
          ) : (
            <Appear key={x.id}>
              <Bubble>
                <MathText color={c.ink}>{l(x.reply!.text)}</MathText>
                {!!x.reply!.items?.length && <PointList items={x.reply!.items} />}
              </Bubble>
            </Appear>
          ),
        )}
        {busy && <Busy />}
      </ScrollView>
      <View style={{ backgroundColor: c.white, borderTopWidth: 1, borderColor: c.line, paddingVertical: 10, gap: 9 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, paddingHorizontal: 14 }}>
          {chips.map((x) => <Chip key={x.en} text={l(x)} onPress={() => { if (!busy) void ask(x); }} />)}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 9, paddingHorizontal: 14, alignItems: 'center' }}>
          <TextInput accessibilityLabel={t('as.ph')} placeholder={t('as.ph')} placeholderTextColor="#6B7C87" value={draft} onChangeText={setDraft} onSubmitEditing={send} submitBehavior="submit" returnKeyType="send" style={{ flex: 1, minHeight: 48, borderRadius: radius.pill, backgroundColor: c.cream, borderWidth: 1, borderColor: '#C9D3DB', paddingHorizontal: 18, fontFamily: font.regular, fontSize: 16, color: c.ink }} />
          <IconBtn icon="send" size={48} label={t('send')} bg={c.navy} color={c.white} disabled={busy || !draft.trim()} onPress={send} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const Bubble = ({ children }: { children: React.ReactNode }) => (
  <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', maxWidth: '94%' }}>
    <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.goldBright, alignItems: 'center', justifyContent: 'center' }}><Icon name="robot-happy-outline" color={c.deep} /></View>
    <View style={{ flexShrink: 1, backgroundColor: c.white, borderWidth: 1, borderColor: c.line, borderRadius: radius.l, borderBottomLeftRadius: 5, padding: 15, gap: 11 }}>{children}</View>
  </View>
);
function Busy() {
  const { t } = useT();
  const time = useClock(20);
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
      <View style={{ transform: [{ rotate: `${time * 120}deg` }] }}><Icon name="cog" size={28} color={c.gold} /></View>
      <Txt v="label" color={c.deep}>{t('as.busy')}</Txt>
    </View>
  );
}
