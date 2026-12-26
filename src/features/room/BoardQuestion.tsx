import React from 'react';
import { Text, View } from 'react-native';

import { useT } from '@/i18n';
import type { GenQuestion } from '@/services/ai/generator';
import { c, font, radius } from '@/theme/tokens';
import { Appear, Btn, MathText, Tap, Txt } from '@/ui/kit';

/** The teacher's question on the smart board, with answers to tap. */
export function BoardQuestion({ q, onPick, onSkip }: { q: GenQuestion; onPick: (i: number) => void; onSkip: () => void }) {
  const { t, l } = useT();
  // Long answers get a row of their own.
  const rows = q.options.some((o) => l(o).replace(/[{}]/g, '').length > 16);
  return (
    <View accessibilityLiveRegion="polite" style={{ gap: 12, padding: 16, justifyContent: 'center', flexGrow: 1 }}>
      <MathText v="h2" color={c.white} center>{l(q.text)}</MathText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {q.options.map((o, i) => (
          <Appear key={i} i={i} style={{ flexGrow: 1, flexBasis: rows ? '100%' : '46%' }}>
            <Tap accessibilityRole="button" label={`${'ABCD'[i]}: ${l(o).replace(/[{}]/g, '')}`} onPress={() => onPick(i)} style={{ flexDirection: 'row', gap: 11, alignItems: 'center', minHeight: rows ? 48 : 58, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.m, borderWidth: 1.5, borderColor: '#3D6486', backgroundColor: '#123A5C' }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.goldBright, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: font.bold, fontSize: 14, color: c.deep }}>{'ABCD'[i]}</Text>
              </View>
              <View style={{ flex: 1 }}><MathText color={c.white} bold>{l(o)}</MathText></View>
            </Tap>
          </Appear>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Txt v="small" color={c.onNavySoft} style={{ flex: 1 }}>{t('class.answer')}</Txt>
        <Btn small kind="onNavy" title={t('class.skip')} onPress={onSkip} />
      </View>
    </View>
  );
}
