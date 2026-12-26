import React, { useState } from 'react';
import { Switch, View } from 'react-native';

import { subjects, topics, type SubjectId } from '@/content';
import { media } from '@/content/media';
import { SubjectDot, openLesson } from '@/features/insight/parts';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Card, Choice, Page, Row, Tag, Txt, useWide } from '@/ui/kit';

export default function Content() {
  const { t, l, num } = useT();
  const wide = useWide();
  const { hiddenTopics, toggleTopic } = useStore();
  const [sub, setSub] = useState<SubjectId>('math');
  const list = topics.filter((k) => k.subjectId === sub);
  const files = Object.keys(media).length * 2;
  const facts: [string, number][] = [[t('co.topics'), topics.length - hiddenTopics.length], [t('co.videos'), files], [t('co.pdfs'), files], [t('co.questions'), topics.reduce((n, k) => n + k.questions.length, 0)]];
  return (
    <Page narrow>
      <View style={{ gap: 6 }}>
        <Txt v="h1">{t('co.t')}</Txt>
        <Txt>{t('co.text')}</Txt>
      </View>
      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.line, paddingVertical: 14 }}>
        {facts.map(([k, v]) => <View key={k} style={{ flex: 1 }}><Txt v={wide ? 'display' : 'h1'} color={c.deep} heading={false}>{num(v)}</Txt><Txt v="small">{k}</Txt></View>)}
      </View>
      <Choice value={sub} onChange={setSub} options={subjects.map((s) => ({ id: s.id, label: l(s.title), icon: s.icon }))} />
      <Card pad={4} style={{ paddingHorizontal: 18 }}>
        {list.map((k, i) => {
          const on = !hiddenTopics.includes(k.id);
          return (
            <View key={k.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: i === list.length - 1 ? 0 : 1, borderColor: c.line }}>
              <View style={{ flex: 1, opacity: on ? 1 : 0.6 }}>
                <Row last left={<SubjectDot id={k.subjectId} />} title={l(k.title)} sub={t('co.meta', { g: k.grade, q: k.questions.length })} right={!on ? <Tag text={t('co.off')} tone="bad" /> : !k.free ? <Tag text={t('co.pack')} tone="gold" /> : null} onPress={() => openLesson(k.id)} />
              </View>
              <Switch accessibilityLabel={t('co.live', { x: l(k.title) })} value={on} onValueChange={() => toggleTopic(k.id)} trackColor={{ true: c.good, false: '#B9C4CC' }} thumbColor={c.white} />
            </View>
          );
        })}
      </Card>
    </Page>
  );
}
