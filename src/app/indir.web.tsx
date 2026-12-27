import React from 'react';

import { Site } from '@/features/site/Site';

/** Install page; the QR code on the site opens it. */
export default function Install() {
  return <Site only="app" />;
}
