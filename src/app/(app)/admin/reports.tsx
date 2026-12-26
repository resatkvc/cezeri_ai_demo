import React from 'react';
import { View } from 'react-native';

import { DAY, dayKey } from '@/domain/analytics';
import { packages, toEuro } from '@/domain/packages';
import { demoRevenue, revenueByMonth, subscriptions } from '@/domain/revenue';
import type { AiFeature } from '@/domain/types';
import { useNow } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { shareText } from '@/services/shareText';
import { useStore } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Blueprint } from '@/ui/brand';
import { Bars, Columns } from '@/ui/charts';
import { Btn, Card, Cols, Empty, Icon, Page, Row, Tag, Txt } from '@/ui/kit';

const FEATURES: AiFeature[] = ['tutor', 'parent', 'questions', 'plan', 'message'];

export default function Reports() {
  const { t, l, lang, num, money, date } = useT();
  const now = useNow();
  const { purchases, aiUsage, users } = useStore();
  const months = revenueByMonth(purchases, now);
  const bars = months.map((m) => ({ id: String(m.at), label: new Date(m.at).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { month: 'short' }), value: lang === 'tr' ? m.value : toEuro(m.value) }));
  const subs = subscriptions(purchases);
  const total = subs.reduce((n, x) => n + x.count, 0);
  const days = Array.from({ length: 7 }, (_, i) => dayKey(now - i * DAY));
  const ai = FEATURES.map((f) => ({ id: f, label: t(`ai.${f}`), value: days.reduce((n, d) => n + (aiUsage[d]?.[f] ?? 0), 0), color: '#1F6FB2' }));
  const facts: [string, string][] = [[t('rp.month'), money(months[5].value)], [t('rp.subs'), num(total)], [t('rp.demo'), money(demoRevenue(purchases))]];
  const lines = () => [
    `${t('rp.file')} (${t('rp.sample')})`, date(now), '',
    ...facts.map(([k, v]) => `${k}: ${v}`), '',
    t('rp.revenue'), ...bars.map((m) => `- ${m.label}: ${num(m.value)}`), '',
    t('rp.byPack'), ...subs.map((x) => `- ${l(x.p.title)}: ${x.count}`), '',
    t('rp.ai'), ...ai.map((x) => `- ${x.label}: ${x.value}`),
  ].join('\n');
  return (
    <Page>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center', maxWidth: '100%' }}>
          <Txt v="h1">{t('rp.t')}</Txt>
          <View><Tag text={t('rp.sample')} tone="gold" /></View>
        </View>
        <Btn small kind="outline" icon="export-variant" title={t('rp.export')} onPress={() => void shareText(t('rp.file'), lines()).catch(() => undefined)} />
      </View>
      <Txt>{t('rp.text')}</Txt>
      <Blueprint style={{ borderRadius: radius.l, padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
        {facts.map(([k, v]) => <View key={k} style={{ flexGrow: 1, flexBasis: 130 }}><Txt v="small" color={c.onNavySoft}>{k}</Txt><Txt v="h1" color={c.white} heading={false}>{v}</Txt></View>)}
      </Blueprint>
      <Cols>
        <Card style={{ gap: 14 }}>
          <Txt v="h2">{t('rp.revenue')}</Txt>
          <Columns rows={bars} format={num} height={170} />
        </Card>
        <Card style={{ gap: 14 }}>
          <Txt v="h2">{t('rp.byPack')}</Txt>
          <Bars max={Math.max(...subs.map((x) => x.count))} format={num} rows={subs.map((x) => ({ id: x.p.id, label: l(x.p.title), value: x.count, color: x.p.color }))} />
        </Card>
      </Cols>
      <Cols>
        <Card style={{ gap: 14 }}>
          <Txt v="h2">{t('rp.ai')}</Txt>
          <Bars max={Math.max(1, ...ai.map((x) => x.value))} format={num} rows={ai} />
        </Card>
        {purchases.length ? (
          <Card style={{ gap: 4 }}>
            <Txt v="h2">{t('rp.last')}</Txt>
            {[...purchases].reverse().slice(0, 6).map((x, i, all) => {
              const p = packages.find((k) => k.id === x.packageId)!;
              return <Row key={x.id} last={i === all.length - 1} left={<Icon name={p.icon} color={p.color} size={28} />} title={l(p.title)} sub={`${users.find((u) => u.id === x.buyerId)?.name ?? ''}, ${t(`mk.${x.plan}`)}, ${date(x.at)}`} right={<Txt v="h3" color={c.deep}>{money(x.price)}</Txt>} />;
            })}
          </Card>
        ) : <Empty icon="cart-outline" title={t('rp.none')} text={t('rp.noneText')} />}
      </Cols>
    </Page>
  );
}
