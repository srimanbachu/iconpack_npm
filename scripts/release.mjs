#!/usr/bin/env node
// Publish every package to npm in dependency order (core first).
//
//   npm run release                       # DRY RUN (default) - nothing is uploaded
//   npm run release -- --publish          # publish for real (npm login first)
//   npm run release -- --publish --tag next   # extra flags go to npm publish
//   npm run release -- --publish --otp=123456 # with npm two-factor auth
//
// Versions already on npm are skipped, so a rerun (say, after a one-time
// password expired halfway) picks up where the last run stopped.
//
// Run `npm run build:packages && npm test` beforehand - this script does not
// build, so what you tested is exactly what ships.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/source.mjs';
import { loadBrand } from './lib/brand.mjs';

const brand = loadBrand();
const argv = process.argv.slice(2);
// Safety: never publish unless explicitly asked to.
const publish = argv.includes('--publish');
const extra = argv.filter((a) => a !== '--publish' && a !== '--dry-run');
if (!publish) {
  extra.push('--dry-run');
  console.log('Dry run - nothing will be uploaded. Pass --publish to publish for real.');
}
const isScoped = brand.name.startsWith('@');

function isPublished(spec) {
  try {
    return execFileSync('npm', ['view', spec, 'version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() !== '';
  } catch {
    return false; // E404: not published yet
  }
}

const order = [
  ['core', 'packages/icons'],
  ['react', 'packages/react'],
  ['vue', 'packages/vue'],
  ['svelte', 'packages/svelte'],
  ['angular', 'packages/angular/dist'], // ng-packagr output is the publishable package
];

// Pre-flight: every package must be built at the version being released.
const stale = order.filter(([, dir]) => {
  const file = join(ROOT, dir, 'package.json');
  return existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).version !== brand.version;
});
if (stale.length) {
  console.error(`✗ ${stale.map(([k]) => brand.packages[k]).join(', ')} not built at ${brand.version}. Run \`npm run build:packages\` first.`);
  process.exit(1);
}

if (publish) {
  // Nothing to do if this version is already out everywhere.
  if (order.every(([key]) => isPublished(`${brand.packages[key]}@${brand.version}`))) {
    console.error(`✗ ${brand.version} is already published for every package. Bump it first: npm run version:bump -- patch`);
    process.exit(1);
  }
  // Fail early with a clear message instead of halfway through.
  try {
    const user = execFileSync('npm', ['whoami'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    console.log(`Publishing ${brand.version} as ${user}.`);
  } catch {
    console.error('✗ Not logged in to npm. Run `npm login` first.');
    process.exit(1);
  }
}

for (const [key, dir] of order) {
  const cwd = join(ROOT, dir);
  const ready = key === 'angular' ? existsSync(join(cwd, 'package.json')) : existsSync(join(cwd, 'dist'));
  if (!ready) {
    console.error(`✗ ${brand.packages[key]}: ${dir} is not built. Run \`npm run build:packages\` first.`);
    process.exit(1);
  }
  // Already on npm (e.g. a rerun after an expired one-time password): skip it.
  const spec = `${brand.packages[key]}@${brand.version}`;
  if (publish && isPublished(spec)) {
    console.log(`\n✓ ${spec} is already on npm - skipped`);
    continue;
  }
  const args = ['publish', ...(isScoped ? ['--access', 'public'] : []), ...extra];
  console.log(`\n→ ${brand.packages[key]}@${brand.version}  (npm ${args.join(' ')})`);
  execFileSync('npm', args, { cwd, stdio: 'inherit' });
}
console.log(publish ? '\n✓ published' : '\n✓ dry run complete (nothing was published)');
