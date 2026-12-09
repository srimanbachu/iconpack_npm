#!/usr/bin/env node
// Publish every package to npm in dependency order (core first).
//
//   npm run release -- --dry-run          # check what would be published
//   npm run release                       # publish for real (npm login first)
//   npm run release -- --tag next         # any extra flags go to npm publish
//
// Run `npm run build:packages && npm test` beforehand - this script does not
// build, so what you tested is exactly what ships.

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/source.mjs';
import { loadBrand } from './lib/brand.mjs';

const brand = loadBrand();
const extra = process.argv.slice(2);
const isScoped = brand.name.startsWith('@');

const order = [
  ['core', 'packages/icons'],
  ['react', 'packages/react'],
  ['vue', 'packages/vue'],
  ['svelte', 'packages/svelte'],
  ['angular', 'packages/angular/dist'], // ng-packagr output is the publishable package
];

for (const [key, dir] of order) {
  const cwd = join(ROOT, dir);
  const ready = key === 'angular' ? existsSync(join(cwd, 'package.json')) : existsSync(join(cwd, 'dist'));
  if (!ready) {
    console.error(`✗ ${brand.packages[key]}: ${dir} is not built. Run \`npm run build:packages\` first.`);
    process.exit(1);
  }
  const args = ['publish', ...(isScoped ? ['--access', 'public'] : []), ...extra];
  console.log(`\n→ ${brand.packages[key]}@${brand.version}  (npm ${args.join(' ')})`);
  execFileSync('npm', args, { cwd, stdio: 'inherit' });
}
console.log('\n✓ done');
