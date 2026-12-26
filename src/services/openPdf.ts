import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { getTopic, type Lang } from '@/content';
import { media } from '@/content/media';

/** Web opens a tab; phones hand the file to the system viewer / share sheet. */
export async function openPdf(topicId: string, lang: Lang): Promise<void> {
  const asset = Asset.fromModule(media[topicId].pdf[lang]);
  if (Platform.OS === 'web') {
    window.open(asset.uri, '_blank', 'noopener');
    return;
  }
  await asset.downloadAsync();
  // Bundled files have hashed names; the share sheet should show the topic instead.
  const named = new File(Paths.cache, `${(getTopic(topicId)?.title[lang] ?? topicId).replace(/[\\/:*?"<>|]/g, ' ')}.pdf`);
  if (!named.exists) new File(asset.localUri ?? asset.uri).copySync(named);
  await Sharing.shareAsync(named.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
