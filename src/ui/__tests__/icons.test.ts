import fs from 'node:fs';
import path from 'node:path';

import glyphs from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json';

const read = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) return f.name === '__tests__' ? [] : read(p);
    return /\.tsx?$/.test(f.name) ? [fs.readFileSync(p, 'utf8')] : [];
  });

/** A misspelt icon name renders as an empty box, so every name used in the app must exist in the font. */
it('uses only icons that exist', () => {
  const src = read(path.join(__dirname, '..', '..')).join('\n');
  const names = new Set<string>();
  for (const m of src.matchAll(/\bicon(?:=|: ?)\{?["']([a-z0-9-]+)["']/g)) names.add(m[1]);
  for (const m of src.matchAll(/<Icon name="([a-z0-9-]+)"/g)) names.add(m[1]);
  for (const m of src.matchAll(/notice\([^,]+, '([a-z0-9-]+)'/g)) names.add(m[1]);
  for (const m of src.matchAll(/<(?:Icon|IconBtn)\b[^>]*?(?:name|icon)=\{([^}]*)\}/g)) for (const k of m[1].matchAll(/'([a-z][a-z0-9-]{2,})'/g)) names.add(k[1]);
  expect(names.size).toBeGreaterThan(80);
  // Conditions inside icon={a === 'x' ? …} are values, not icon names.
  const values = ['approved', 'right'];
  const missing = [...names].filter((n) => !(n in glyphs) && !values.includes(n));
  expect(missing).toEqual([]);
});

it('finds an outline twin for every tab that is not selected', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'shell.tsx'), 'utf8');
  const solid = src.match(/SOLID_ONLY = new Set\(\[(.*?)\]\)/)![1];
  const tabs = [...src.matchAll(/main: \[(.*)\]/g)].flatMap((m) => [...m[1].matchAll(/icon: '([a-z-]+)'/g)].map((x) => x[1]));
  expect(tabs.length).toBeGreaterThan(15);
  expect(tabs.filter((n) => !solid.includes(`'${n}'`) && !(`${n}-outline` in glyphs))).toEqual([]);
});
