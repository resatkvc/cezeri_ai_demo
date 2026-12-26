import { Asset } from 'expo-asset';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { Lang } from '@/content';
import { media } from '@/content/media';

/** Web opens a tab; phones hand the file to the system viewer / share sheet. */
export async function openPdf(topicId: string, lang: Lang): Promise<void> {
  const asset = Asset.fromModule(media[topicId].pdf[lang]);
  if (Platform.OS === 'web') {
    window.open(asset.uri, '_blank', 'noopener');
    return;
  }
  await asset.downloadAsync();
  await Sharing.shareAsync(asset.localUri ?? asset.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
