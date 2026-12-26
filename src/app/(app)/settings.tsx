import React from 'react';
import { Switch, View } from 'react-native';

import { APP } from '@/brand';
import { teachers } from '@/content';
import { useT } from '@/i18n';
import { say, stopVoice, useVoice } from '@/services/voice';
import { useStore } from '@/store';
import { Portrait } from '@/teachers/Portrait';
import { c } from '@/theme/tokens';
import { Mark } from '@/ui/brand';
import { Btn, Card, Choice, Cols, Notice, Page, Txt } from '@/ui/kit';
import { ResetBox } from '@/ui/RoleSwitcher';

export default function Settings() {
  const { t, l, lang } = useT();
  const { autoSpeak, rate, set, setLang } = useStore();
  const speaking = useVoice((v) => v.id === 'mizan-test');
  return (
    <Page>
      <Txt v="h1">{t('nav.settings')}</Txt>
      <Cols>
        <>
          <Card style={{ gap: 12 }}>
            <Txt v="h3" color={c.deep}>{t('set.lang')}</Txt>
            <Txt v="small">{t('set.langText')}</Txt>
            <Choice value={lang} onChange={(v) => { stopVoice(); setLang(v); }} options={[{ id: 'tr', label: 'Türkçe' }, { id: 'en', label: 'English' }]} />
          </Card>
          <Card style={{ gap: 14 }}>
            <Txt v="h3" color={c.deep}>{t('set.voice')}</Txt>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Txt v="label" color={c.deep}>{t('set.auto')}</Txt>
                <Txt v="small">{t('set.autoText')}</Txt>
              </View>
              <Switch accessibilityLabel={t('set.auto')} value={autoSpeak} onValueChange={(v) => set({ autoSpeak: v })} trackColor={{ true: c.gold, false: '#C5CED5' }} thumbColor={c.white} />
            </View>
            <Txt v="label" color={c.deep}>{t('set.rate')}</Txt>
            <Choice value={String(rate)} onChange={(v) => set({ rate: Number(v) })} options={[{ id: '0.8', label: t('set.slow') }, { id: '1', label: t('set.normal') }, { id: '1.2', label: t('set.fast') }]} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Portrait id="mizan" size={84} />
              <Btn small kind="outline" icon={speaking ? 'stop' : 'volume-high'} title={t('set.test')} onPress={() => (speaking ? stopVoice() : void say('mizan-test', l(teachers[0].bio), lang, 'mizan', rate))} />
            </View>
          </Card>
        </>
        <>
          <Card style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <Mark size={52} onLight />
              <View>
                <Txt v="h2">{`${APP.name} ${APP.display}`}</Txt>
                <Txt v="small" color={c.muted}>{`${t('set.tech')}: ${APP.version}`}</Txt>
              </View>
            </View>
            <Notice tone="navy" title={t('set.honest')} text={t('set.honestText')} />
            <Txt v="small" color={c.muted}>{t('set.credits')}</Txt>
          </Card>
          <Card style={{ gap: 12 }}>
            <Txt v="h3" color={c.deep}>{t('reset.title')}</Txt>
            <Txt v="small">{t('reset.text')}</Txt>
            <ResetBox />
          </Card>
        </>
      </Cols>
    </Page>
  );
}
