import { Asset } from 'expo-asset';
import React, { useEffect, useRef } from 'react';

import { READER, ReaderLink, type ReadPhoto } from './protocol';

/** Hidden page that reads text from photos; hands its read function to the parent. */
export function Reader({ onReady }: { onReady: (read: ReadPhoto) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const link = new ReaderLink((m) => frame.current?.contentWindow?.postMessage(m, '*'));
    const hear = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow) link.receive(e.data); };
    window.addEventListener('message', hear);
    onReady(link.read);
    frame.current!.src = Asset.fromModule(READER).uri;
    return () => window.removeEventListener('message', hear);
  }, [onReady]);
  return <iframe ref={frame} title="reader" aria-hidden tabIndex={-1} style={{ position: 'absolute', width: 1, height: 1, opacity: 0, border: 0, pointerEvents: 'none' }} />;
}
