import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useT } from '@/i18n';
import { c, font } from '@/theme/tokens';

/** True while the on-screen keyboard is open. */
export function useKeyboardUp() {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const a = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setUp(true));
    const b = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setUp(false));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);
  return up;
}

/** For every scrolling area with a text field: moving the page puts the keyboard away. */
export const dragCloses = { keyboardDismissMode: 'on-drag' } as const;

/**
 * Keeps its content above the keyboard and offers a button that closes it; an iPhone has no such key of its own.
 * Edge-to-edge Android windows are not resized by the system, so both platforms need the padding.
 * Use it once per window: app shell, sign-in screens and sheets. `ownClose` is for screens that bring their own button.
 */
export function KeyboardRoom({ style, children, ownClose }: { style?: StyleProp<ViewStyle>; children: React.ReactNode; ownClose?: boolean }) {
  const { t } = useT();
  const up = useKeyboardUp();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View style={[{ flex: 1 }, style]}>{children}</View>
      {up && !ownClose && (
        <View style={{ alignItems: 'flex-end', backgroundColor: c.mist, borderTopWidth: 1, borderTopColor: '#CDD5DB' }}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('keyboard.close')} onPress={Keyboard.dismiss} style={{ minHeight: 44, flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 18 }}>
            <Text style={{ fontFamily: font.bold, fontSize: 15, color: c.navy }}>{t('keyboard.close')}</Text>
            <MaterialCommunityIcons name="keyboard-close" size={22} color={c.navy} />
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
