import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import type { Topic } from '@/content';
import { topicMastery } from '@/domain/analytics';
import { hasAccess } from '@/domain/packages';
import { Score } from '@/features/insight/parts';
import type { Learner } from '@/features/insight/useLearner';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { c } from '@/theme/tokens';
import { Icon, Row, Tag } from '@/ui/kit';

export function TopicRow({ topic, x, last }: { topic: Topic; x: Learner; last?: boolean }) {
  const { t, l } = useT();
  const purchases = useStore((s) => s.purchases);
  const open = hasAccess(topic, purchases, x.user!.id);
  const m = topicMastery(x.attempts, x.user!.id, topic.id);
  const seen = x.watched.includes(topic.id);
  return (
    <Row
      last={last}
      title={l(topic.title)}
      sub={[l(topic.goal), seen ? t('courses.watched') : ''].filter(Boolean).join(' ')}
      left={
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: open ? c.navy : c.mist, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={!open ? 'lock-outline' : seen ? 'check' : 'play'} color={open ? c.goldBright : c.muted} />
        </View>
      }
      right={!open ? <Tag text={t('courses.locked')} tone="gold" /> : m !== null ? <Score value={m} /> : undefined}
      onPress={() => router.push(`/lesson/${topic.id}`)}
    />
  );
}
