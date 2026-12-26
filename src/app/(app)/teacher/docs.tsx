import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import type { LessonPlan } from '@/domain/types';
import { SubjectDot } from '@/features/insight/parts';
import { PlanView, useExportPlan } from '@/features/teacher/PlanStudio';
import { useT } from '@/i18n';
import { openPdf } from '@/services/openPdf';
import { useMe, useStore, visibleTopics } from '@/store';
import { c } from '@/theme/tokens';
import { Btn, Card, Cols, Empty, Icon, Notice, Page, Row, Sheet, Txt } from '@/ui/kit';

export default function Docs() {
  const { t, l, lang, date } = useT();
  const sub = useMe()!.subjectId ?? 'math';
  const { plans, hiddenTopics, deletePlan } = useStore();
  const [open, setOpen] = useState<LessonPlan | null>(null);
  const [err, setErr] = useState(false);
  const exportPlan = useExportPlan();
  const topics = visibleTopics(hiddenTopics).filter((k) => k.subjectId === sub);
  return (
    <Page>
      <Txt v="h1">{t('docs.t')}</Txt>
      <Cols>
        {plans.length ? (
          <Card style={{ gap: 4 }}>
            <Txt v="h2">{t('docs.plans')}</Txt>
            {plans.map((p, i) => <Row key={p.id} last={i === plans.length - 1} left={<Icon name="notebook-outline" size={28} color={c.goldInk} />} title={l(p.title)} sub={`${t('minutes', { n: p.minutes })}, ${date(p.at)}`} onPress={() => setOpen(p)} />)}
          </Card>
        ) : <Empty icon="notebook-plus-outline" title={t('docs.noPlans')} text={t('docs.noPlansText')} action={t('plan.make')} onAction={() => router.push('/teacher/studio?tab=plan')} />}
        <Card style={{ gap: 4 }}>
          <Txt v="h2">{t('docs.pdfs')}</Txt>
          {err && <Notice tone="bad" title={t('lesson.pdfErr')} />}
          {topics.map((k, i) => <Row key={k.id} last={i === topics.length - 1} left={<SubjectDot id={k.subjectId} />} title={l(k.title)} sub={t('courses.grade', { n: k.grade })} right={<Icon name="file-pdf-box" size={26} color={c.bad} />} onPress={() => { setErr(false); openPdf(k.id, lang).catch(() => setErr(true)); }} />)}
        </Card>
      </Cols>
      <Sheet open={!!open} onClose={() => setOpen(null)} title={t('studio.tab.plan')}>
        {open && (
          <PlanView plan={open} actions={
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Btn small kind="outline" icon="export-variant" title={t('plan.export')} onPress={() => void exportPlan(open)} />
              <Btn small kind="danger" icon="trash-can-outline" title={t('docs.del')} onPress={() => { deletePlan(open.id); setOpen(null); }} />
            </View>
          } />
        )}
      </Sheet>
    </Page>
  );
}
