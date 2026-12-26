import React, { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { useT } from '@/i18n';
import { c, font } from '@/theme/tokens';

import { Bar, Txt, styles } from './kit';

/** Weekly success trend. Tap or hover a week to read its value. */
export function Trend({ data, color = '#1F6FB2', height = 190, goal = 70, dark }: { data: { at: number; value: number }[]; color?: string; height?: number; goal?: number; dark?: boolean }) {
  const { t, date } = useT();
  const [w, setW] = useState(0);
  const [on, setOn] = useState<number | null>(null);
  const ink = dark ? c.onNavySoft : c.muted;
  const grid = dark ? c.navyLine : '#E6E9EB';
  const pad = { l: 34, r: 22, t: 26, b: 26 };
  const lo = Math.max(0, Math.floor((Math.min(goal, ...data.map((d) => d.value)) - 8) / 10) * 10);
  const x = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, data.length - 1);
  const y = (v: number) => pad.t + ((100 - v) / (100 - lo)) * (height - pad.t - pad.b);
  const ix = on ?? data.length - 1;
  const cur = data[ix];
  const line = data.map((d, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(d.value)}`).join(' ');
  if (!data.length) return null;
  const label = `${date(cur.at)}: ${t('pct', { n: cur.value })}`;
  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={{ height }} accessible accessibilityLabel={`${t('chart.trend')}. ${data.map((d) => `${date(d.at)} ${t('pct', { n: d.value })}`).join(', ')}`}>
      {w > 0 && (
        <>
          <Svg width={w} height={height}>
            {[lo, (lo + 100) / 2, 100].map((v) => (
              <React.Fragment key={v}>
                <Line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke={grid} strokeWidth={1} />
                <SvgText x={pad.l - 8} y={y(v) + 4} fontSize={12} fontFamily={font.regular} fill={ink} textAnchor="end">
                  {String(v)}
                </SvgText>
              </React.Fragment>
            ))}
            <Line x1={pad.l} x2={w - pad.r} y1={y(goal)} y2={y(goal)} stroke={ink} strokeWidth={1.5} strokeDasharray="6 4" />
            <SvgText x={w - pad.r} y={y(goal) + 15} fontSize={12} fontFamily={font.semi} fill={ink} textAnchor="end">
              {`${t('chart.goal')} ${goal}`}
            </SvgText>
            <Path d={`${line} L ${x(data.length - 1)} ${y(lo)} L ${x(0)} ${y(lo)} Z`} fill={color} opacity={0.1} />
            <Path d={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            {on !== null && <Line x1={x(ix)} x2={x(ix)} y1={pad.t} y2={y(lo)} stroke={ink} strokeWidth={1} />}
            <Circle cx={x(ix)} cy={y(cur.value)} r={6} fill={color} stroke={dark ? c.navy : c.white} strokeWidth={2} />
            <SvgText x={Math.min(w - pad.r, Math.max(pad.l + 40, x(ix)))} y={15} fontSize={14} fontFamily={font.bold} fill={dark ? c.white : c.deep} textAnchor={ix === data.length - 1 ? 'end' : ix === 0 ? 'start' : 'middle'}>
              {label}
            </SvgText>
            {data.map((d, i) => (i === 0 || i === data.length - 1 || (w > 520 && i % 2 === 0 && i < data.length - 2) ? <SvgText key={d.at} x={x(i)} y={height - 6} fontSize={12} fontFamily={font.regular} fill={ink} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>{date(d.at)}</SvgText> : null))}
          </Svg>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row' }}>
            {data.map((d, i) => (
              <Pressable key={d.at} accessible={false} tabIndex={-1} onHoverIn={() => setOn(i)} onHoverOut={() => setOn(null)} onPress={() => setOn(i)} style={{ flex: 1 }} />
            ))}
          </View>
        </>
      )}
    </View>
  );
}

/** Horizontal bars with the name and value written out, so colour never carries meaning alone. */
export function Bars({ rows, max = 100, format }: { rows: { id: string; label: string; value: number | null; color: string }[]; max?: number; format?: (v: number) => string }) {
  const { t } = useT();
  return (
    <View style={{ gap: 14 }}>
      {rows.map((r) => (
        <View key={r.id} style={{ gap: 6 }}>
          <View style={styles.between}>
            <Txt v="label" color={c.deep} style={{ flex: 1 }}>{r.label}</Txt>
            <Txt v="label" color={c.deep}>{r.value === null ? t('noData') : format ? format(r.value) : t('pct', { n: r.value })}</Txt>
          </View>
          <Bar value={((r.value ?? 0) / max) * 100} color={r.color} height={10} />
        </View>
      ))}
    </View>
  );
}

/** Daily columns; the highest and the latest day are labelled. */
export function Columns({ rows, color = c.gold, height = 150, format = String }: { rows: { id: string; label: string; value: number }[]; color?: string; height?: number; format?: (v: number) => string }) {
  const [on, setOn] = useState<string | null>(null);
  const max = Math.max(1, ...rows.map((r) => r.value));
  const top = rows.reduce((a, b) => (b.value > a.value ? b : a), rows[0]);
  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-end' }} accessible accessibilityLabel={rows.map((r) => `${r.label} ${format(r.value)}`).join(', ')}>
      {rows.map((r, i) => {
        const show = on === r.id || (!on && (r.id === top.id || i === rows.length - 1));
        return (
          <Pressable key={r.id} tabIndex={-1} onHoverIn={() => setOn(r.id)} onHoverOut={() => setOn(null)} onPress={() => setOn(on === r.id ? null : r.id)} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <Txt v="label" color={show ? c.deep : 'transparent'}>{format(r.value)}</Txt>
            <View style={{ width: '62%', maxWidth: 24, height: Math.max(3, (r.value / max) * height), backgroundColor: color, borderTopLeftRadius: 4, borderTopRightRadius: 4, opacity: on && on !== r.id ? 0.5 : 1 }} />
            <Txt v="small" color={c.muted}>{r.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
