import { Asset } from 'expo-asset';
import { useEffect, useState } from 'react';

const ready = new Map<number, Promise<string>>();

/**
 * Loads a sound or film completely and returns an address inside the browser.
 * Safari asks for media in parts, and not every web host can answer that; a loaded file always plays.
 */
export function loaded(file: number): Promise<string> {
  const known = ready.get(file);
  if (known) return known;
  const { uri } = Asset.fromModule(file);
  const job = fetch(uri)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.blob();
    })
    .then((b) => URL.createObjectURL(b))
    .catch(() => {
      ready.delete(file);
      return uri;
    });
  ready.set(file, job);
  return job;
}

export function usePlayable(file: number): number | string | null {
  const [at, setAt] = useState<{ file: number; url: string } | null>(null);
  useEffect(() => {
    let here = true;
    void loaded(file).then((url) => here && setAt({ file, url }));
    return () => {
      here = false;
    };
  }, [file]);
  return at?.file === file ? at.url : null;
}
