import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { SubjectDot } from '@/features/insight/parts';
import { ClassPicker } from '@/features/teacher/parts';
import { useClass } from '@/features/teacher/useClass';
import { useT } from '@/i18n';
import { useMe } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Appear, Bar, Btn, Empty, Icon, Page, Tag, Tap, Txt } from '@/ui/kit';

export default function TeacherTasks() {
  const { t, l, date } = useT();
  const [cid, setCid] = useState('6a');
  const x = useClass(cid, useMe()!.subjectId ?? 'math');
  const create = () => router.push('/teacher/studio?tab=quiz');
  return (
    <Page narrow>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt v="h1">{t('tt.t')}</Txt>
        <Btn small icon="plus" title={t('tt.new')} onPress={create} />
      </View>
      <ClassPicker value={cid} onChange={setCid} />
      {!x.tasks.length && <Empty icon="clipboard-plus-outline" title={t('tt.none')} text={t('tt.noneText')} action={t('tt.new')} onAction={create} />}
      {x.tasks.map((k, i) => (
        <Appear key={k.a.id} i={i}>
          <Tap onPress={() => router.push(`/teacher/tasks/${k.a.id}`)} label={`${l(k.a.title)}, ${t('tt.handed', { a: k.done.length, b: x.kids.length })}`} style={{ backgroundColor: c.white, borderWidth: 1, borderColor: c.line, borderRadius: radius.l, padding: 18, gap: 13 }}>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <SubjectDot id={k.a.subjectId} />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt v="h3" color={c.deep}>{l(k.a.title)}</Txt>
                <Txt v="small" color={k.late ? c.bad : c.muted}>{`${t(`kind.${k.a.kind}`)}, ${t(k.late ? 'tasks.late' : 'tasks.due', { d: date(k.a.dueAt) })}`}</Txt>
              </View>
              {k.avg !== null ? <Tag text={`${t('tt.avg')} ${t('pct', { n: k.avg })}`} /> : <Icon name="chevron-right" color={c.muted} />}
            </View>
            <Bar value={(k.done.length / x.kids.length) * 100} color={c.goldBright} />
            <Txt v="small">{t('tt.handed', { a: k.done.length, b: x.kids.length })}</Txt>
          </Tap>
        </Appear>
      ))}
    </Page>
  );
}
