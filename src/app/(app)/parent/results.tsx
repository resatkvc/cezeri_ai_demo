import React, { useState } from 'react';
import { View } from 'react-native';

import type { Attempt } from '@/domain/types';
import { useChild } from '@/features/family/useChild';
import { TaskCard } from '@/features/insight/TaskCard';
import { ResultRows } from '@/features/insight/parts';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { Card, Choice, Cols, Empty, Page, Txt } from '@/ui/kit';

export default function ParentResults() {
  const { t } = useT();
  const { child } = useChild();
  const x = useLearner(child?.id ?? '');
  const [kind, setKind] = useState<Attempt['kind'] | 'all'>('all');
  const list = x.mine.filter((a) => kind === 'all' || a.kind === kind);
  return (
    <Page>
      <Txt v="h1">{t('res.t')}</Txt>
      <Cols>
        <>
          <View style={{ gap: 12 }}>
            <Txt v="h2">{t('res.open')}</Txt>
            {x.todo.length ? x.todo.map((k) => <TaskCard key={k.a.id} {...k} action={false} />) : <Txt>{t('res.noneOpen')}</Txt>}
          </View>
          {x.finished.length > 0 && (
            <View style={{ gap: 12 }}>
              <Txt v="h2">{t('res.done')}</Txt>
              {x.finished.map((k) => <TaskCard key={k.a.id} {...k} action={false} />)}
            </View>
          )}
        </>
        <View style={{ gap: 12 }}>
          <Txt v="h2">{t('res.all')}</Txt>
          <Choice value={kind} onChange={setKind} options={[{ id: 'all', label: t('all') }, { id: 'quiz', label: t('kind.quiz') }, { id: 'homework', label: t('kind.homework') }, { id: 'exam', label: t('kind.exam') }]} />
          {list.length ? <Card pad={4} style={{ paddingHorizontal: 18 }}><ResultRows list={list.slice(0, 12)} /></Card> : <Empty icon="clipboard-search-outline" title={t('res.none')} text={t('res.noneText')} />}
        </View>
      </Cols>
    </Page>
  );
}
