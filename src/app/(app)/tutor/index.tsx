import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { getSubject, teachers, type TeacherId } from '@/content';
import { useT } from '@/i18n';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Appear, Grid, Icon, Page, Tag, Tap, Txt } from '@/ui/kit';

const TONE: Record<TeacherId, string> = { mizan: '#17456F', damla: '#0C5748', divit: '#5E1A31', echo: '#3D2D74' };

export default function TutorGallery() {
  const { t, l } = useT();
  return (
    <Page>
      <View style={{ gap: 6 }}>
        <Txt v="h1">{t('tutor.pick')}</Txt>
        <Txt>{t('tutor.pickText')}</Txt>
      </View>
      <Grid min={360} gap={16}>
        {teachers.map((p, i) => (
          <Appear key={p.id} i={i}>
            <Tap onPress={() => router.push(`/tutor/${p.id}`)} label={`${t('tutor.meet', { name: p.name })}. ${l(p.role)}`} style={{ borderRadius: radius.l, overflow: 'hidden' }}>
              <Blueprint style={{ backgroundColor: TONE[p.id], flexDirection: 'row', alignItems: 'flex-end', minHeight: 218 }}>
                <View style={{ width: 156, marginLeft: 4 }}>
                  <TeacherLive id={p.id} size={156} mood="happy" fps={10} />
                </View>
                <View style={{ flex: 1, padding: 16, paddingLeft: 6, gap: 6, alignSelf: 'center' }}>
                  <Txt v="h1" color={c.white}>{p.name}</Txt>
                  <Txt v="label" color={c.goldBright}>{p.subjects.map((x) => l(getSubject(x).title)).join(', ')}</Txt>
                  <Txt v="small" color={c.white}>{l(p.bio)}</Txt>
                </View>
              </Blueprint>
            </Tap>
          </Appear>
        ))}
      </Grid>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Icon name="information-outline" color={c.muted} />
        <Txt v="small" style={{ flex: 1 }}>{t('tutor.demoText')}</Txt>
        <Tag text={t('tutor.demo')} tone="navy" />
      </View>
    </Page>
  );
}
