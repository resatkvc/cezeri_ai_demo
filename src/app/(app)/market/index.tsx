import { Redirect, router } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { ownsPackage, packages, priceOf, yearlySaving, type Package } from '@/domain/packages';
import type { PlanId } from '@/domain/types';
import { useChild } from '@/features/family/useChild';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { TeacherLive } from '@/teachers/TeacherLive';
import { c, font, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Appear, Btn, Card, Choice, Grid, Icon, Page, Tag, Txt, useWide } from '@/ui/kit';

export default function Market() {
  const { t, l } = useT();
  const wide = useWide();
  const { child, first } = useChild();
  const purchases = useStore((s) => s.purchases);
  const [plan, setPlan] = useState<PlanId>('monthly');
  if (!child) return <Redirect href="/" />;
  const premium = packages.find((p) => p.premium)!;
  const open = (p: Package) => router.push(`/market/${p.id}?plan=${plan}`);
  const owned = (p: Package) => ownsPackage(p.id, purchases, child.id);
  return (
    <Page>
      <View style={{ gap: 6 }}>
        <Txt v="h1">{t('mk.t')}</Txt>
        <Txt>{t('mk.text', { name: first })}</Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <Choice value={plan} onChange={setPlan} options={[{ id: 'monthly', label: t('mk.monthly') }, { id: 'yearly', label: t('mk.yearly') }]} />
        <View><Tag tone="good" text={t('mk.save', { n: yearlySaving(premium) })} /></View>
      </View>
      <Blueprint style={{ borderRadius: radius.l, padding: wide ? 30 : 20, flexDirection: wide ? 'row' : 'column', gap: 20, alignItems: wide ? 'center' : 'stretch' }}>
        <View style={{ flex: wide ? 1 : undefined, gap: 13 }}>
          <Tag text={owned(premium) ? t('mk.owned') : t('mk.best')} tone={owned(premium) ? 'good' : 'gold'} icon={owned(premium) ? 'check' : 'crown-outline'} />
          <Txt v="display" color={c.white} heading>{l(premium.title)}</Txt>
          <Txt color={c.white}>{l(premium.tagline)}</Txt>
          <Price p={premium} plan={plan} dark />
          <Btn title={t('mk.see')} icon="arrow-right" onPress={() => open(premium)} style={{ alignSelf: 'flex-start' }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          {(['mizan', 'damla', 'divit', 'echo'] as const).map((id) => <View key={id} style={{ marginHorizontal: wide ? -8 : -6 }}><TeacherLive id={id} size={wide ? 132 : 88} mood="happy" fps={8} /></View>)}
        </View>
      </Blueprint>
      <Grid min={wide ? 380 : 300} gap={16}>
        {packages.filter((p) => !p.premium).map((p, i) => (
          <Appear key={p.id} i={i}>
            <Card style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                <View style={{ width: 54, height: 54, borderRadius: radius.m, backgroundColor: p.color, alignItems: 'center', justifyContent: 'center' }}><Icon name={p.icon} size={29} color={c.white} /></View>
                <View style={{ flex: 1 }}>
                  <Txt v="h2">{l(p.title)}</Txt>
                  <Txt v="small">{l(p.tagline)}</Txt>
                </View>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                {owned(p) ? <Tag text={t('mk.owned')} tone="good" icon="check" /> : <Price p={p} plan={plan} />}
                <Btn small kind="navy" title={t('mk.see')} onPress={() => open(p)} />
              </View>
            </Card>
          </Appear>
        ))}
      </Grid>
      <Txt v="small" color={c.muted} center>{t('mk.demo')}</Txt>
    </Page>
  );
}

export function Price({ p, plan, dark }: { p: Package; plan: PlanId; dark?: boolean }) {
  const { t, money } = useT();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
      <Text style={{ fontFamily: font.heavy, fontSize: 25, color: dark ? c.goldBright : c.deep }}>{money(priceOf(p, plan))}</Text>
      <Txt v="small" color={dark ? c.onNavySoft : c.muted}>{t(plan === 'monthly' ? 'mk.perMonth' : 'mk.perYear')}</Txt>
    </View>
  );
}
