import { router } from 'expo-router';
import React, { useState } from 'react';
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

import { Activities } from './Activities';

/** One topic; a tap opens its activities in place. Locked topics lead to the page that explains the package. */
export function TopicRow({ topic, x, last, first }: { topic: Topic; x: Learner; last?: boolean; /** Open from the start. */ first?: boolean }) {
  const { t, l } = useT();
  const purchases = useStore((s) => s.purchases);
  const [wide, setWide] = useState(!!first);
  const open = hasAccess(topic, purchases, x.user!.id);
  const m = topicMastery(x.attempts, x.user!.id, topic.id);
  const seen = x.watched.includes(topic.id);
  const spread = open && wide;
  return (
    <View style={!last && { borderBottomWidth: 1, borderBottomColor: c.line }}>
      <Row
        last
        title={l(topic.title)}
        sub={[l(topic.goal), seen ? t('courses.watched') : ''].filter(Boolean).join(' ')}
        left={
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: open ? c.navy : c.mist, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={!open ? 'lock-outline' : seen ? 'check' : 'book-open-variant'} color={open ? c.goldBright : c.muted} />
          </View>
        }
        right={!open ? <Tag text={t('courses.locked')} tone="gold" /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {m !== null && <Score value={m} />}
            <Icon name={spread ? 'chevron-up' : 'chevron-down'} color={c.muted} />
          </View>
        )}
        onPress={() => (open ? setWide(!wide) : router.push(`/lesson/${topic.id}`))}
        expanded={open ? spread : undefined}
      />
      {spread && <View style={{ paddingBottom: 16 }}><Activities topic={topic} studentId={x.user!.id} /></View>}
    </View>
  );
}
