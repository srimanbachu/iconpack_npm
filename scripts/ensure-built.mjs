#!/usr/bin/env node
// Used by `npm run dev`: generate + build the packages the website imports,
// but only when they have not been built yet (keeps dev startup fast).
import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT } from './lib/source.mjs';

const needed = ['packages/icons/dist/index.js', 'packages/react/dist/index.js', 'apps/web/lib/generated/packages.ts'];
if (needed.every((f) => existsSync(join(ROOT, f)))) process.exit(0);
console.log('Packages not built yet - generating and building core + react…');
execSync('node scripts/generate.mjs core react', { cwd: ROOT, stdio: 'inherit' });
execSync('npm run build -w packages/icons && npm run build -w packages/react', { cwd: ROOT, stdio: 'inherit' });
