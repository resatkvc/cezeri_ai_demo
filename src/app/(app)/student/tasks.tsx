import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { TaskCard } from '@/features/insight/TaskCard';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { useMe } from '@/store';
import { Appear, Choice, Empty, Page, Txt } from '@/ui/kit';

export default function Tasks() {
  const { t } = useT();
  const x = useLearner(useMe()!.id);
  const [tab, setTab] = useState<'open' | 'done'>('open');
  const list = tab === 'open' ? x.todo : x.finished;
  return (
    <Page narrow>
      <Txt v="h1">{t('tasks.t')}</Txt>
      <Choice value={tab} onChange={setTab} options={[{ id: 'open', label: `${t('tasks.open')} (${x.todo.length})` }, { id: 'done', label: `${t('tasks.done')} (${x.finished.length})` }]} />
      {list.length ? (
        <View style={{ gap: 14 }}>{list.map((k, i) => <Appear key={k.a.id} i={i}><TaskCard {...k} /></Appear>)}</View>
      ) : (
        <Empty icon="clipboard-check-outline" title={t(tab === 'open' ? 'tasks.noneOpen' : 'tasks.noneDone')} text={t(tab === 'open' ? 'tasks.noneOpenText' : 'tasks.noneDoneText')} action={t('tasks.see')} onAction={() => router.navigate('/student/courses')} />
      )}
    </Page>
  );
}
