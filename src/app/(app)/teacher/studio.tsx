import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { MessageStudio } from '@/features/teacher/MessageStudio';
import { PlanStudio } from '@/features/teacher/PlanStudio';
import { QuizStudio } from '@/features/teacher/QuizStudio';
import { useT } from '@/i18n';
import { useMe } from '@/store';
import { Choice, Page, Tag, Txt } from '@/ui/kit';

type Tab = 'quiz' | 'plan' | 'msg';

export default function Studio() {
  const { t } = useT();
  const { tab: from } = useLocalSearchParams<{ tab?: Tab }>();
  const [pick, setPick] = useState<{ from?: string; tab: Tab }>({ from, tab: from ?? 'quiz' });
  // A new link into the studio wins over the tab that was open before.
  const tab = from && from !== pick.from ? from : pick.tab;
  const sub = useMe()!.subjectId ?? 'math';
  return (
    <Page>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Txt v="h1">{t('studio.t')}</Txt>
          <View><Tag text={t('tutor.demo')} tone="gold" /></View>
        </View>
        <Txt>{t('studio.text')}</Txt>
      </View>
      <Choice value={tab} onChange={(k) => setPick({ from, tab: k })} options={[{ id: 'quiz', label: t('studio.tab.quiz'), icon: 'head-question-outline' }, { id: 'plan', label: t('studio.tab.plan'), icon: 'notebook-edit-outline' }, { id: 'msg', label: t('studio.tab.msg'), icon: 'email-edit-outline' }]} />
      {tab === 'quiz' ? <QuizStudio subjectId={sub} /> : tab === 'plan' ? <PlanStudio subjectId={sub} /> : <MessageStudio />}
    </Page>
  );
}
