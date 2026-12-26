import React from 'react';

import { useChild } from '@/features/family/useChild';
import { BadgeWall, LevelBar, SubjectCard, TopicMastery, TrendCard, WeakList, openLesson } from '@/features/insight/parts';
import { useLearner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { Card, Cols, Page, Txt } from '@/ui/kit';

export default function ParentProgress() {
  const { t } = useT();
  const { child, first } = useChild();
  const x = useLearner(child?.id ?? '');
  if (!child) return null;
  return (
    <Page>
      <Txt v="h1">{t('pr.t', { name: first })}</Txt>
      <Cols ratio={[1.35, 1]}>
        <>
          <TrendCard x={x} />
          <TopicMastery x={x} />
        </>
        <>
          <WeakList x={x} title={t('prog.missing')} onOpen={openLesson} />
          <SubjectCard x={x} />
          <Card><LevelBar x={x} /></Card>
          <BadgeWall x={x} />
        </>
      </Cols>
    </Page>
  );
}
