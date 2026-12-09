#!/usr/bin/env node
// Bump the shared release version in brand.config.json.
//
//   npm run version:bump -- patch   # 0.1.1 -> 0.1.2  (fixes, docs, metadata)
//   npm run version:bump -- minor   # 0.1.1 -> 0.2.0  (new icons, new options)
//   npm run version:bump -- major   # 0.1.1 -> 1.0.0  (breaking changes)
//   npm run version:bump -- 0.3.0   # an exact version
//
// Then `npm run build:packages` copies it into all five packages.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/source.mjs';

const file = join(ROOT, 'brand.config.json');
const brand = JSON.parse(readFileSync(file, 'utf8'));
const arg = process.argv[2] ?? 'patch';
const [major, minor, patch] = brand.version.split('-')[0].split('.').map(Number);

const next =
  arg === 'major' ? `${major + 1}.0.0`
  : arg === 'minor' ? `${major}.${minor + 1}.0`
  : arg === 'patch' ? `${major}.${minor}.${patch + 1}`
  : /^\d+\.\d+\.\d+(-[\w.]+)?$/.test(arg) ? arg
  : null;
if (!next) {
  console.error(`Expected patch, minor, major or a version like 1.2.3 - got "${arg}".`);
  process.exit(1);
}

brand.version = next;
writeFileSync(file, JSON.stringify(brand, null, 2) + '\n');
console.log(`✓ version -> ${next}`);
console.log('  Next: add a CHANGELOG.md entry, then npm run build:packages && npm test');
