// Maps react-native-svg elements to DOM SVG so the app's own drawings can be rendered in Chrome.
import React from 'react';
const el = (tag) => (props) => React.createElement(tag, props);
export const Svg = el('svg'), G = el('g'), Path = el('path'), Circle = el('circle'), Ellipse = el('ellipse'), Rect = el('rect'), Line = el('line'), Text = el('text'), Defs = el('defs'), LinearGradient = el('linearGradient'), Stop = el('stop');
export default Svg;
