import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MarkShape } from '@/brand';
import { BlueprintBackdrop } from '@/visuals/Visual';
const root = createRoot(document.getElementById('root'));
window.icon = ({ bg, scale }) => flushSync(() => root.render(
  <svg viewBox="0 0 1024 1024" width={1024} height={1024}>
    <defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#174A74" /><stop offset="1" stopColor="#06213B" /></linearGradient></defs>
    {bg && <><rect width={1024} height={1024} fill="url(#b)" /><BlueprintBackdrop w={1024} h={1024} /></>}
    <g transform={`translate(${512 - 50 * scale},${512 - 50 * scale}) scale(${scale})`}><MarkShape /></g>
  </svg>));
