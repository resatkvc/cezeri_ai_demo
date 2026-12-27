import { Redirect } from 'expo-router';

/** The install page belongs to the web; the app is already installed here. */
export default function Install() {
  return <Redirect href="/" />;
}
