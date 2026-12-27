// Shows the school's official logo next to the demo mark, on this computer only.
//   npm run brand:official -- ~/Desktop/logo.png     add or replace
//   npm run brand:official -- --remove               back to the temporary mark
// The target folder is git-ignored: use it only with the school's permission.
import { copyFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'brand-private', 'school-logo.png');
const [arg] = process.argv.slice(2);

if (arg === '--remove') {
  rmSync(target, { force: true });
  console.log('Removed. Restart Expo with --clear.');
} else if (!arg) {
  console.error('Usage: npm run brand:official -- <logo.png> | --remove');
  process.exit(1);
} else {
  const png = readFileSync(arg);
  if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    console.error('The logo must be a PNG file (transparent background works best).');
    process.exit(1);
  }
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(arg, target);
  console.log('Logo added on this computer. Restart Expo with --clear.');
}
