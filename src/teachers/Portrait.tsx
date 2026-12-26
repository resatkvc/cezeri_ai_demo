import { Image } from 'expo-image';
import React from 'react';

import { getTeacher, type TeacherId } from '@/content';

import { PORTRAIT } from './media';

/** A teacher for cards and headers: head and shoulders, or down to the hip with `half`. Cut off straight, so it belongs on a bottom edge. */
export const Portrait = ({ id, size, half }: { id: TeacherId; size: number; half?: boolean }) => (
  <Image source={PORTRAIT[id][half ? 'half' : 'bust']} accessibilityLabel={getTeacher(id).name} contentFit="contain" contentPosition="bottom" style={{ width: size, height: size * (half ? 1.25 : 0.9) }} />
);
