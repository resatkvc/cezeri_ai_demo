import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

export const dataUrl = async (uri: string): Promise<string> => `data:image/jpeg;base64,${await new File(uri).base64()}`;

/** In an installed Android app a bundled picture is a resource without a path; the copy leaves out its size, which makes expo-asset write a real file. */
export async function bundledDataUrl(id: number): Promise<string> {
  const { name, type, hash, uri } = Asset.fromModule(id);
  const file = await new Asset({ name, type, hash, uri }).downloadAsync();
  return dataUrl(file.localUri ?? uri);
}
