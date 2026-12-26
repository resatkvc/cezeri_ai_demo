import { Platform, Share } from 'react-native';

/** Phones open the share sheet; browsers download a text file. */
export async function shareText(title: string, text: string): Promise<void> {
  if (Platform.OS !== 'web') {
    await Share.share({ title, message: text });
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/[\\/:*?"<>|]/g, ' ').trim()}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
