import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { getSubject, type SubjectId, type Topic } from '@/content';
import { SubjectDot } from '@/features/insight/parts';
import { useT } from '@/i18n';
import { classes, useStore, visibleTopics } from '@/store';
import { useClock } from '@/teachers/TeacherLive';
import { c, font, radius } from '@/theme/tokens';
import { Card, Choice, Icon, Row, Sheet, Tap, Txt } from '@/ui/kit';

import type { ClassView } from './useClass';

export const ClassPicker = ({ value, onChange, dark }: { value: string; onChange: (id: string) => void; dark?: boolean }) => <Choice dark={dark} value={value} onChange={onChange} options={classes.map((k) => ({ id: k.id, label: k.name }))} />;

/** Two meshing gears while a mock AI service works. */
export function Working({ text }: { text: string }) {
  const time = useClock(24);
  return (
    <Card style={{ alignItems: 'center', gap: 14, paddingVertical: 40 }}>
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', height: 74 }}>
        <View style={{ transform: [{ rotate: `${time * 70}deg` }], width: 58, height: 58 }}><Icon name="cog" size={58} color={c.goldBright} /></View>
        <View style={{ transform: [{ rotate: `${-time * 98 + 12}deg` }], width: 42, height: 42, marginTop: 31, marginLeft: -9 }}><Icon name="cog" size={42} color={c.navy} /></View>
      </View>
      <Txt v="h3" color={c.deep} center>{text}</Txt>
    </Card>
  );
}

/** One hue, light to dark; the number is always written in the cell. */
const RAMP: [number, string, string][] = [[90, '#17517F', '#FFFFFF'], [80, '#2C73AB', '#FFFFFF'], [70, '#8DBBE0', c.deep], [60, '#BFD9EE', c.deep], [0, '#E8F1F8', c.deep]];
const shade = (v: number) => RAMP.find(([min]) => v >= min)!;

export function TopicMap({ x }: { x: ClassView }) {
  const { t, l } = useT();
  const [room, setRoom] = useState(0);
  // Fill wide cards; on phones keep cells readable and scroll sideways.
  const w = Math.max(78, Math.floor(room / Math.max(1, x.map.length)) - 4);
  const cell = (v: number | null, k: string, strong?: boolean) => {
    const [, bg, fg] = v === null ? [0, '#F1F1EC', c.muted] : shade(v);
    return (
      <View key={k} style={{ width: w, height: 38, borderRadius: 7, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: strong ? font.heavy : font.semi, fontSize: 14, color: fg }}>{v ?? '–'}</Text>
      </View>
    );
  };
  return (
    <Card style={{ gap: 12 }}>
      <View style={{ gap: 3 }}>
        <Txt v="h2">{t('te.map')}</Txt>
        <Txt v="small" color={c.muted}>{t('te.mapText')}</Txt>
      </View>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 104, gap: 4, paddingTop: 62 }}>
          {x.kids.map((k) => (
            <Tap key={k.u.id} onPress={() => router.push(`/teacher/classes/${k.u.id}`)} label={k.u.name} style={{ height: 38, justifyContent: 'center' }}>
              <Txt v="label" color={c.deep} lines={1}>{k.u.name}</Txt>
            </Tap>
          ))}
          <View style={{ height: 38, justifyContent: 'center' }}><Txt v="label" color={c.deep} style={{ fontFamily: font.heavy }}>{t('te.mapAvg')}</Txt></View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator style={{ flex: 1 }} onLayout={(e) => setRoom(e.nativeEvent.layout.width)} contentContainerStyle={{ flexDirection: 'column', gap: 4, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', gap: 4, height: 58, alignItems: 'flex-end' }}>
            {x.map.map(({ t: topic }) => (
              <Text key={topic.id} numberOfLines={3} style={{ width: w, fontFamily: font.semi, fontSize: 12, lineHeight: 14, color: c.body, textAlign: 'center' }}>{l(topic.title)}</Text>
            ))}
          </View>
          {x.kids.map((k) => <View key={k.u.id} accessible accessibilityLabel={`${k.u.name}: ${x.map.map((m) => `${l(m.t.title)} ${k.cells[m.i] ?? t('noData')}`).join(', ')}`} style={{ flexDirection: 'row', gap: 4 }}>{x.map.map((m) => cell(k.cells[m.i], m.t.id))}</View>)}
          <View style={{ flexDirection: 'row', gap: 4 }}>{x.map.map((m) => cell(m.avg, m.t.id, true))}</View>
        </ScrollView>
      </View>
    </Card>
  );
}

/** Field that opens a topic list. */
export function TopicPicker({ value, onChange, subjectId }: { value: Topic; onChange: (t: Topic) => void; subjectId?: SubjectId }) {
  const { t, l } = useT();
  const [open, setOpen] = useState(false);
  const hidden = useStore((s) => s.hiddenTopics);
  const list = visibleTopics(hidden).filter((k) => !subjectId || k.subjectId === subjectId);
  return (
    <View style={{ gap: 6 }}>
      <Txt v="label" color={c.deep}>{t('studio.topic')}</Txt>
      <Tap onPress={() => setOpen(true)} label={`${t('studio.topic')}: ${l(value.title)}`} style={{ minHeight: 52, borderRadius: radius.m, borderWidth: 1, borderColor: '#BFCAD2', backgroundColor: c.white, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Icon name={getSubject(value.subjectId).icon} color={getSubject(value.subjectId).color} />
        <Txt color={c.deep} style={{ flex: 1 }}>{l(value.title)}</Txt>
        <Icon name="chevron-down" color={c.muted} />
      </Tap>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('studio.pickTopic')}>
        <View>
          {list.map((k, i) => <Row key={k.id} last={i === list.length - 1} left={<SubjectDot id={k.subjectId} size={40} />} title={l(k.title)} sub={t('courses.grade', { n: k.grade })} right={k.id === value.id ? <Icon name="check" color={c.good} /> : undefined} onPress={() => { onChange(k); setOpen(false); }} />)}
        </View>
      </Sheet>
    </View>
  );
}

export function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 7 }}>
      <Txt v="label" color={c.deep}>{label}</Txt>
      {children}
    </View>
  );
}
