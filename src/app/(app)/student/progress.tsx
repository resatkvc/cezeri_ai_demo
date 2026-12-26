import React from 'react';

import { BadgeWall, LevelBar, ResultRows, SubjectCard, TopicMastery, TrendCard, WeakList, openLesson } from '@/features/insight/parts';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { useMe } from '@/store';
import { Card, Cols, Page, Txt } from '@/ui/kit';

export default function Progress() {
  const { t } = useT();
  const x = useLearner(useMe()!.id);
  return (
    <Page>
      <Txt v="h1">{t('prog.t')}</Txt>
      <Cols ratio={[1.35, 1]}>
        <>
          <TrendCard x={x} />
          <TopicMastery x={x} />
          <Card style={{ gap: 4 }}>
            <Txt v="h2">{t('prog.results')}</Txt>
            <ResultRows list={x.mine.slice(0, 6)} onOpen={(a) => openLesson(a.topicId)} />
          </Card>
        </>
        <>
          <Card><LevelBar x={x} /></Card>
          <SubjectCard x={x} />
          <WeakList x={x} title={t('st.weak')} onOpen={openLesson} />
          <BadgeWall x={x} />
        </>
      </Cols>
    </Page>
  );
}
