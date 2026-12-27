import React, { useSyncExternalStore } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * A phone browser does not shrink the page when its keyboard opens; it only reports a smaller visible part.
 * That part is measured here, so the text field and the conversation stay in view.
 */
const view = typeof window === 'undefined' ? null : window.visualViewport;
const listen = (on: () => void) => {
  view?.addEventListener('resize', on);
  view?.addEventListener('scroll', on);
  return () => {
    view?.removeEventListener('resize', on);
    view?.removeEventListener('scroll', on);
  };
};
/**
 * "height:top" of the visible part while a keyboard covers the page, otherwise empty. A zoomed page is left alone.
 * Safari shrinks `innerHeight` together with the visible part, so the page itself is the measure.
 */
const read = () => (view && view.scale < 1.05 && Math.max(window.innerHeight, document.documentElement.clientHeight) - view.height > 180 ? `${Math.round(view.height)}:${Math.round(view.pageTop)}` : '');
const usePart = () => useSyncExternalStore(listen, read, () => '');

export const useKeyboardUp = () => usePart() !== '';

/** A browser would also count the page's own movements as a drag, so nothing is set here. */
export const dragCloses = {};

/** Phone browsers bring their own button to close the keyboard. */
export function KeyboardRoom({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode; ownClose?: boolean }) {
  const part = usePart();
  const [height, top] = part.split(':').map(Number);
  return <View style={[{ flex: 1 }, style, !!part && { position: 'absolute', left: 0, right: 0, top, height }]}>{children}</View>;
}
