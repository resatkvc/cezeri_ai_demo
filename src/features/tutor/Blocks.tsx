import React from 'react';
import { Text, View } from 'react-native';

import { useT } from '@/i18n';
import type { Block } from '@/services/ai/types';
import { c, font, radius } from '@/theme/tokens';
import { BoardPicture } from '@/ui/Board';
import { Appear, Icon, MathText, Tap, styles } from '@/ui/kit';

export function StepList({ items }: { items: { tr: string; en: string }[] }) {
  const { l } = useT();
  return (
    <View style={{ gap: 10 }}>
      {items.map((x, i) => (
        <Appear key={i} i={i * 3} style={{ flexDirection: 'row', gap: 11, alignItems: 'center' }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.navy, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: font.bold, fontSize: 14, color: c.white }}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <MathText color={c.deep}>{l(x)}</MathText>
          </View>
        </Appear>
      ))}
    </View>
  );
}

export const PointList = ({ items }: { items: { tr: string; en: string }[] }) => {
  const { l } = useT();
  return (
    <View style={{ gap: 8 }}>
      {items.map((x, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="water" size={17} color={c.gold} />
          <View style={{ flex: 1 }}><MathText color={c.deep}>{l(x)}</MathText></View>
        </View>
      ))}
    </View>
  );
};

/** One option row, shared by quizzes and the chat. */
export function Option({ i, text, state, onPress, disabled }: { i: number; text: string; state: 'idle' | 'picked' | 'right' | 'wrong' | 'dim'; onPress?: () => void; disabled?: boolean }) {
  const look = { idle: [c.white, '#C9D3DB', c.deep], picked: [c.goldWash, c.gold, c.deep], right: [c.goodWash, c.good, c.good], wrong: [c.badWash, c.bad, c.bad], dim: [c.white, c.line, c.muted] }[state];
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityRole="radio" accessibilityState={{ checked: state === 'picked' || state === 'right', disabled: !!disabled }} label={`${'ABCD'[i]}: ${text.replace(/[{}]/g, '')}`} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 54, paddingHorizontal: 13, paddingVertical: 8, borderRadius: radius.m, borderWidth: state === 'idle' || state === 'dim' ? 1 : 2, borderColor: look[1], backgroundColor: look[0] }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: look[1], alignItems: 'center', justifyContent: 'center' }}>
        {state === 'right' || state === 'wrong' ? <Icon name={state === 'right' ? 'check-bold' : 'close-thick'} size={17} color={look[2]} /> : <Text style={{ fontFamily: font.bold, fontSize: 14, color: look[2] }}>{'ABCD'[i]}</Text>}
      </View>
      <View style={{ flex: 1 }}><MathText color={c.deep} bold>{text}</MathText></View>
    </Tap>
  );
}

export function Blocks({ blocks, pick, onPick, onBoard }: { blocks: Block[]; pick?: number; onPick: (b: Extract<Block, { t: 'quiz' }>, i: number) => void; onBoard: (b: Extract<Block, { t: 'visual' }>) => void }) {
  const { l, t } = useT();
  return (
    <View style={{ gap: 13 }}>
      {blocks.map((b, i) => {
        if (b.t === 'text') return <MathText key={i} color={c.ink}>{l(b.v)}</MathText>;
        if (b.t === 'points') return <PointList key={i} items={b.items} />;
        if (b.t === 'steps')
          return (
            <View key={i} style={{ gap: 12, backgroundColor: c.cream, borderRadius: radius.m, padding: 14 }}>
              {b.title && <MathText v="h3" color={c.deep}>{l(b.title)}</MathText>}
              <StepList items={b.items} />
            </View>
          );
        if (b.t === 'visual')
          return (
            <View key={i} style={{ gap: 2 }}>
              <BoardPicture spec={b.spec} />
              <Tap label={t('tutor.toBoard')} onPress={() => onBoard(b)} style={[styles.row, { minHeight: 44, alignSelf: 'flex-start' }]}>
                <Icon name="projector-screen-outline" size={18} color={c.goldInk} />
                <Text style={{ fontFamily: font.bold, fontSize: 14, color: c.goldInk }}>{t('tutor.toBoard')}</Text>
              </Tap>
            </View>
          );
        return (
          <View key={i} style={{ gap: 9 }}>
            <MathText v="h3" color={c.deep}>{l(b.q.text)}</MathText>
            {b.q.options.map((o, k) => (
              <Option key={k} i={k} text={l(o)} disabled={pick !== undefined} onPress={() => onPick(b, k)} state={pick === undefined ? 'idle' : k === b.q.answer ? 'right' : k === pick ? 'wrong' : 'dim'} />
            ))}
          </View>
        );
      })}
    </View>
  );
}
