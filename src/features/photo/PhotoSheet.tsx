import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, View } from 'react-native';

import type { TeacherId } from '@/content';
import { useT } from '@/i18n';
import { c, radius } from '@/theme/tokens';
import { Btn, Field, Notice, Sheet, Tap, Txt } from '@/ui/kit';

import { dataUrl } from './dataUrl';
import type { ReadPhoto } from './protocol';
import { Reader } from './Reader';
import { SAMPLES } from './samples';

const SIGNS = ['+', '−', '×', '÷', '=', '/', '%'];
type Step = { at: 'choose' } | { at: 'reading'; image: string } | { at: 'check'; image: string; empty: boolean };

/** Photograph a printed question, check what was read, then ask the teacher. Reading happens on this device. */
export function PhotoSheet({ open, onClose, teacher, name, onAsk }: { open: boolean; onClose: () => void; teacher: TeacherId; name: string; onAsk: (text: string) => void }) {
  const { t, lang } = useT();
  const [step, setStep] = useState<Step>({ at: 'choose' });
  const [text, setText] = useState('');
  const [note, setNote] = useState<'photo.denied' | 'photo.failed' | null>(null);
  const read = useRef<ReadPhoto | null>(null);
  const run = useRef(0);
  const onReady = useCallback((f: ReadPhoto) => { read.current = f; }, []);

  const close = () => {
    run.current++;
    setStep({ at: 'choose' });
    setText('');
    setNote(null);
    onClose();
  };
  const work = async (image: string, load: () => Promise<string>) => {
    const mine = ++run.current;
    setNote(null);
    setStep({ at: 'reading', image });
    let found = '';
    try {
      found = await read.current!(await load(), lang);
    } catch {
      if (mine === run.current) setNote('photo.failed');
    }
    if (mine !== run.current) return;
    setText(found);
    setStep({ at: 'check', image, empty: !found });
  };
  const take = async (camera: boolean) => {
    setNote(null);
    try {
      if (camera && Platform.OS !== 'web' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return setNote('photo.denied');
      const o: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, allowsEditing: Platform.OS !== 'web' };
      const r = await (camera ? ImagePicker.launchCameraAsync(o) : ImagePicker.launchImageLibraryAsync(o));
      const a = r.canceled ? null : r.assets[0];
      if (a) await work(a.uri, () => dataUrl(a.uri));
    } catch {
      setNote('photo.failed');
    }
  };
  const sample = (id: number) => {
    const a = Asset.fromModule(id);
    void work(a.uri, async () => dataUrl(Platform.OS === 'web' ? a.uri : ((await a.downloadAsync()).localUri ?? a.uri)));
  };

  return (
    <Sheet open={open} onClose={close} title={t('photo.t')}>
      {open && <Reader onReady={onReady} />}
      {step.at === 'choose' ? (
        <>
          <Txt>{t('photo.text', { name })}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Btn icon="camera-outline" title={t('photo.camera')} onPress={() => void take(true)} style={{ flexGrow: 1 }} />
            <Btn kind="outline" icon="image-outline" title={t('photo.library')} onPress={() => void take(false)} style={{ flexGrow: 1 }} />
          </View>
          {note && <Notice tone="warn" title={t(note)} text={t(note === 'photo.denied' ? 'photo.deniedText' : 'photo.failedText')} />}
          {note === 'photo.denied' && <Btn small kind="ghost" title={t('photo.openSettings')} onPress={() => void Linking.openSettings()} style={{ alignSelf: 'flex-start' }} />}
          <Txt v="label" color={c.deep}>{t('photo.samples')}</Txt>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {SAMPLES[lang][teacher].map((id, i) => (
              <Tap key={id} label={t('photo.sample', { n: i + 1 })} onPress={() => sample(id)} style={{ flex: 1, maxWidth: 230, borderRadius: radius.m, overflow: 'hidden', borderWidth: 1, borderColor: c.line }}>
                <Image source={id} style={{ width: '100%', aspectRatio: 900 / 560 }} contentFit="cover" />
              </Tap>
            ))}
          </View>
          <Txt v="small" color={c.muted}>{t('photo.limits')}</Txt>
        </>
      ) : (
        <>
          <Image source={{ uri: step.image }} accessibilityLabel={t('photo.yours')} style={{ width: '100%', height: 170, borderRadius: radius.m, backgroundColor: c.mist }} contentFit="contain" />
          {step.at === 'reading' ? (
            <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 60 }}>
              <ActivityIndicator color={c.gold} />
              <Txt>{t('photo.reading')}</Txt>
            </View>
          ) : (
            <>
              {step.empty && <Notice tone="warn" title={t(note ?? 'photo.empty')} text={t('photo.emptyText')} />}
              <Field label={t('photo.check')} value={text} onChangeText={setText} multiline maxLength={220} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                {SIGNS.map((x) => (
                  <Tap key={x} label={x} onPress={() => setText((v) => `${v.trimEnd()} ${x} `)} style={{ width: 44, height: 44, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center', backgroundColor: c.mist }}>
                    <Txt v="h3" color={c.deep}>{x}</Txt>
                  </Tap>
                ))}
              </View>
              <Txt v="small" color={c.muted}>{t('photo.checkText')}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                <Btn icon="send" title={t('photo.ask', { name })} disabled={!text.trim()} onPress={() => { const q = text; close(); onAsk(q); }} style={{ flexGrow: 1 }} />
                <Btn kind="outline" icon="camera-retake-outline" title={t('photo.again')} onPress={() => { run.current++; setNote(null); setStep({ at: 'choose' }); }} />
              </View>
            </>
          )}
        </>
      )}
    </Sheet>
  );
}
