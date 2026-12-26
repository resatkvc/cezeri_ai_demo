import React, { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, type StyleProp, type ViewStyle } from 'react-native';

/** True while the on-screen keyboard is open (always false on web). */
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

/**
 * Keeps its content above the keyboard. Edge-to-edge Android windows are not resized by the system,
 * so both platforms need the padding. Use it once per window: app shell, sign-in screens and sheets.
 */
export const KeyboardRoom = ({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) => (
  <KeyboardAvoidingView behavior="padding" style={style}>
    {children}
  </KeyboardAvoidingView>
);
