import React, { useState } from 'react';
import { View } from 'react-native';

import { topicsOf, type SubjectId } from '@/content';
import type { LessonPlan } from '@/domain/types';
import { useT } from '@/i18n';
import { lessonPlan } from '@/services/ai/assistants';
import { wait } from '@/services/mockApi';
import { shareText } from '@/services/shareText';
import { uid, useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Btn, Card, Choice, Cols, Empty, Icon, MathText, Reveal, Tag, Txt } from '@/ui/kit';

import { Labelled, TopicPicker, Working } from './parts';

export function PlanView({ plan, actions }: { plan: LessonPlan; actions?: React.ReactNode }) {
  const { t, l } = useT();
  return (
    <Card style={{ gap: 20 }}>
      <View style={{ gap: 6 }}>
        <Txt v="h1">{l(plan.title)}</Txt>
        <Tag icon="clock-outline" text={t('minutes', { n: plan.minutes })} />
      </View>
      {actions}
      {plan.sections.map((s) => (
        <View key={s.title.en} style={{ gap: 9 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, borderBottomWidth: 1, borderColor: c.line, paddingBottom: 7 }}>
            <Txt v="h3" color={c.deep}>{l(s.title)}</Txt>
            {s.minutes ? <Txt v="label" color={c.goldInk}>{t('minutes', { n: s.minutes })}</Txt> : null}
          </View>
          {s.items.map((x, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ paddingTop: 3 }}><Icon name="circle-small" size={18} color={c.gold} /></View>
              <View style={{ flex: 1 }}><MathText>{l(x)}</MathText></View>
            </View>
          ))}
        </View>
      ))}
    </Card>
  );
}

export function useExportPlan() {
  const { t, l } = useT();
  return (p: LessonPlan) => shareText(l(p.title), [`${l(p.title)} (${t('minutes', { n: p.minutes })})`, ...p.sections.map((s) => [`\n${l(s.title)}${s.minutes ? ` (${t('minutes', { n: s.minutes })})` : ''}`, ...s.items.map((x) => `- ${l(x).replace(/[{}]/g, '')}`)].join('\n'))].join('\n')).catch(() => undefined);
}

export function PlanStudio({ subjectId }: { subjectId: SubjectId }) {
  const { t } = useT();
  const [topic, setTopic] = useState(() => topicsOf(subjectId, 6)[0]);
  const [minutes, setMinutes] = useState('40');
  const [focus, setFocus] = useState<'balanced' | 'practice' | 'discovery'>('balanced');
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<LessonPlan | null>(null);
  const saved = useStore((s) => s.plans.some((p) => p.id === plan?.id));
  const exportPlan = useExportPlan();
  const make = async () => {
    setBusy(true);
    setPlan(null);
    await wait(1600);
    useStore.getState().countAi('plan');
    setPlan(lessonPlan(topic.id, Number(minutes), focus, uid('pl'), Date.now()));
    setBusy(false);
  };
  return (
    <Cols ratio={[1, 1.5]}>
      <Card style={{ gap: 18 }}>
        <TopicPicker value={topic} subjectId={subjectId} onChange={setTopic} />
        <Labelled label={t('plan.minutes')}><Choice value={minutes} onChange={setMinutes} options={['40', '60', '80'].map((n) => ({ id: n, label: t('minutes', { n }) }))} /></Labelled>
        <Labelled label={t('plan.focus')}><Choice value={focus} onChange={setFocus} options={(['balanced', 'practice', 'discovery'] as const).map((k) => ({ id: k, label: t(`plan.${k}`) }))} /></Labelled>
        <Btn icon="creation" title={t('plan.make')} loading={busy} onPress={make} />
      </Card>
      <Reveal when={busy ? 'busy' : plan ? 'done' : null}>{busy ? <Working text={t('studio.busyPlan')} /> : plan ? (
        <PlanView plan={plan} actions={
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Btn small kind={saved ? 'outline' : 'gold'} disabled={saved} icon={saved ? 'check' : 'content-save-outline'} title={t(saved ? 'plan.saved' : 'plan.save')} onPress={() => useStore.getState().savePlan(plan)} />
            <Btn small kind="outline" icon="export-variant" title={t('plan.export')} onPress={() => void exportPlan(plan)} />
          </View>
        } />
      ) : <Empty icon="notebook-edit-outline" title={t('plan.empty')} text={t('plan.emptyText')} />}</Reveal>
    </Cols>
  );
}
