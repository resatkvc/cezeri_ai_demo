import { Asset } from 'expo-asset';

export async function dataUrl(uri: string): Promise<string> {
  const blob = await (await fetch(uri)).blob();
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result as string);
    r.onerror = () => no(r.error);
    r.readAsDataURL(blob);
  });
}

export const bundledDataUrl = (id: number): Promise<string> => dataUrl(Asset.fromModule(id).uri);
