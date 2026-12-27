import { Redirect } from 'expo-router';
import React from 'react';

import { Site } from '@/features/site/Site';
import { firstPage } from '@/ui/shell';

/** Added to the home screen of a phone, the page behaves like the app; in a browser visitors see the product site first. */
const asApp = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

export default function Start() {
  return asApp() ? <Redirect href={firstPage() as never} /> : <Site />;
}
