import { File } from 'expo-file-system';

export const dataUrl = async (uri: string): Promise<string> => `data:image/jpeg;base64,${await new File(uri).base64()}`;
