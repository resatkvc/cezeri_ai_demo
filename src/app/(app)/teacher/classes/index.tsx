import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { Score } from '@/features/insight/parts';
import { ClassPicker } from '@/features/teacher/parts';
import { useClass } from '@/features/teacher/useClass';
import { useT } from '@/i18n';
import { fold } from '@/services/ai/tutor';
import { useMe } from '@/store';
import { Avatar, Card, Choice, Empty, Field, Page, Row, Txt } from '@/ui/kit';

export default function Classes() {
  const { t, l } = useT();
  const me = useMe()!;
  const [cid, setCid] = useState('6a');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'name' | 'low'>('name');
  const x = useClass(cid, me.subjectId ?? 'math');
  const kids = x.kids
    .filter((k) => fold(k.u.name).includes(fold(q.trim())))
    .sort((a, b) => (sort === 'low' ? (a.value ?? 101) - (b.value ?? 101) : a.u.name.localeCompare(b.u.name, 'tr')));
  return (
    <Page narrow>
      <Txt v="h1">{t('cls.t')}</Txt>
      <ClassPicker value={cid} onChange={setCid} />
      <Field label={t('cls.search')} value={q} onChangeText={setQ} autoCorrect={false} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt v="h3">{t('cls.count', { n: kids.length })}</Txt>
        <Choice value={sort} onChange={setSort} options={[{ id: 'name', label: t('cls.sort.name') }, { id: 'low', label: t('cls.sort.low') }]} />
      </View>
      {kids.length ? (
        <Card pad={4} style={{ paddingHorizontal: 18 }}>
          {kids.map((k, i) => <Row key={k.u.id} last={i === kids.length - 1} left={<Avatar name={k.u.name} />} title={k.u.name} sub={[t('cls.no', { n: k.u.number ?? '' }), k.weak ? t('te.weakIn', { x: l(k.weak.title) }) : ''].filter(Boolean).join(', ')} right={k.value === null ? <Txt v="small">{t('noData')}</Txt> : <Score value={k.value} />} onPress={() => router.push(`/teacher/classes/${k.u.id}`)} />)}
        </Card>
      ) : (
        <Empty icon="account-search-outline" title={t('cls.none')} text={t('cls.noneText')} />
      )}
    </Page>
  );
}
