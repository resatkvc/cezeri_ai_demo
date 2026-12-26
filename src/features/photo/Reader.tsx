import { Asset } from 'expo-asset';
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

import { READER, ReaderLink, type ReadPhoto } from './protocol';

/** Hidden page that reads text from photos; hands its read function to the parent. */
export function Reader({ onReady }: { onReady: (read: ReadPhoto) => void }) {
  const web = useRef<WebView<object>>(null);
  const [uri, setUri] = useState<string | null>(null);
  const link = useRef<ReaderLink | null>(null);
  useEffect(() => {
    link.current = new ReaderLink((m) => web.current?.postMessage(m));
    onReady(link.current.read);
    void Asset.fromModule(READER).downloadAsync().then((a) => setUri(a.localUri ?? a.uri)).catch(() => {});
  }, [onReady]);
  if (!uri) return null;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' }}>
      <WebView<object> ref={web} source={{ uri }} originWhitelist={['*']} allowFileAccess allowFileAccessFromFileURLs allowingReadAccessToURL={uri} javaScriptEnabled domStorageEnabled={false} onMessage={(e) => link.current?.receive(e.nativeEvent.data)} />
    </View>
  );
}
