import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { getSubject, type Topic } from '@/content';
import { useT, type Key } from '@/i18n';
import { openPdf } from '@/services/openPdf';
import { stopVoice } from '@/services/voice';
import { useStore } from '@/store';
import { c, radius } from '@/theme/tokens';
import { Icon, Notice, Tap, Txt } from '@/ui/kit';

type Kind = 'video' | 'tutor' | 'summary' | 'cards' | 'quiz' | 'pdf';
const LOOK: Record<Kind, [icon: string, color: string, wash: string]> = {
  video: ['play-circle-outline', '#1F6FB2', '#E3EFF9'], tutor: ['human-male-board', '#7E5A12', '#FBF1DA'], summary: ['text-box-outline', '#12866F', '#DFF3EE'],
  cards: ['cards-outline', '#7A5AB5', '#EDE7F8'], quiz: ['pencil-outline', '#D2622A', '#FCEADF'], pdf: ['file-pdf-box', '#A8324A', '#FAE6EA'],
};
const NONE: string[] = [];

/** Everything a topic offers, one tap away. Finished activities carry a tick. */
export function Activities({ topic, studentId, here }: { topic: Topic; studentId: string; here?: Kind }) {
  const { t, lang } = useT();
  const [err, setErr] = useState(false);
  const seen = useStore((s) => s.watched[studentId] ?? NONE).includes(topic.id);
  const carded = useStore((s) => s.carded[studentId] ?? NONE).includes(topic.id);
  const tested = useStore((s) => s.attempts.some((a) => a.studentId === studentId && a.topicId === topic.id));
  const role = useStore((s) => s.users.find((u) => u.id === s.userId)?.role);
  const done: Partial<Record<Kind, boolean>> = { video: seen, cards: carded, quiz: tested };
  // Parents look at the material; a quiz would count as the child's result.
  const list = (Object.keys(LOOK) as Kind[]).filter((k) => k !== here && !(k === 'quiz' && role === 'parent'));
  const open = (k: Kind) => {
    stopVoice();
    if (k === 'pdf') {
      setErr(false);
      openPdf(topic.id, lang).catch(() => setErr(true));
      return;
    }
    router.push({ video: `/lesson/${topic.id}`, summary: `/lesson/${topic.id}?at=summary`, tutor: `/tutor/${getSubject(topic.subjectId).teacherId}?topic=${topic.id}`, cards: `/cards/${topic.id}`, quiz: `/quiz/${topic.id}` }[k] as never);
  };
  return (
    <View style={{ gap: 10 }}>
      <View accessibilityLabel={t('act.t')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {list.map((k) => {
          const [icon, color, wash] = LOOK[k];
          const name = t(`act.${k}` as Key);
          return (
            <Tap key={k} label={done[k] ? `${name}, ${t('act.done')}` : name} onPress={() => open(k)} style={{ flexGrow: 1, flexBasis: '30%', minHeight: 84, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 4, borderRadius: radius.m, borderWidth: 1, borderColor: done[k] ? '#9FD3BE' : c.line, backgroundColor: c.white }}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: wash, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={22} color={color} /></View>
              <Txt v="label" color={c.deep} center lines={1}>{name}</Txt>
              {done[k] && <View style={{ position: 'absolute', right: 6, top: 6 }}><Icon name="check-circle" size={18} color={c.good} /></View>}
            </Tap>
          );
        })}
      </View>
      {err && <Notice tone="bad" title={t('lesson.pdfErr')} />}
    </View>
  );
}
