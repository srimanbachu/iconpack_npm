#!/usr/bin/env node
// Generate framework sources from the committed icon set.
//
//   npm run generate              # every package
//   npm run generate -- react vue # selected targets
//
// Also keeps every package.json in step with brand.config.json (names,
// version, cross-package dependencies) and copies the LICENSE in.

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT } from './lib/source.mjs';
import { loadBrand } from './lib/brand.mjs';
import { loadIconSet } from './lib/icon-set.mjs';

const ALL = ['core', 'react', 'vue', 'svelte', 'angular'];
const requested = process.argv.slice(2);
const targets = requested.length ? requested : ALL;
for (const t of targets) if (!ALL.includes(t)) throw new Error(`Unknown target "${t}" (expected ${ALL.join(', ')})`);

const brand = loadBrand();
const set = loadIconSet();
let files = 0;
const write = (file, content) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
  files++;
};

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + '\n');

// Names currently on disk, so renamed packages can be swapped everywhere.
const previousNames = new Set();

for (const target of ALL) {
  const targetFile = join(ROOT, 'scripts/targets', `${target}.mjs`);
  if (!existsSync(targetFile)) continue;
  const mod = await import(targetFile);
  const pkgDir = join(ROOT, mod.dir);
  const pkgFile = join(pkgDir, 'package.json');
  if (!existsSync(pkgFile)) continue;
  const pkg = readJson(pkgFile);
  previousNames.add(pkg.name);

  // package.json bookkeeping runs for every package so renames stay atomic.
  pkg.name = brand.packages[target];
  pkg.version = brand.version;
  if (brand.repository) pkg.repository = { type: 'git', url: brand.repository, directory: mod.dir };
  writeJson(pkgFile, pkg);
  if (existsSync(join(ROOT, 'LICENSE'))) cpSync(join(ROOT, 'LICENSE'), join(pkgDir, 'LICENSE'));

  if (!targets.includes(target)) continue;
  const t0 = Date.now();
  const before = files;
  rmSync(join(pkgDir, mod.generatedDir ?? 'src/generated'), { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
  await mod.generate({ ...set, brand, pkgDir, write, readJson, writeJson });
  console.log(`✓ ${target.padEnd(8)} ${String(files - before).padStart(5)} files  ${Date.now() - t0}ms  → ${mod.dir}`);
}

// Point the website at the (possibly renamed) packages.
const webPkgFile = join(ROOT, 'apps/web/package.json');
if (existsSync(webPkgFile)) {
  const web = readJson(webPkgFile);
  const deps = web.dependencies ?? {};
  const wanted = Object.entries(brand.packages).filter(([key]) => key === 'core' || key === 'react');
  for (const name of Object.keys(deps)) if (previousNames.has(name)) delete deps[name];
  for (const [, name] of wanted) deps[name] = '*';
  web.dependencies = Object.fromEntries(Object.entries(deps).sort(([a], [b]) => a.localeCompare(b)));
  writeJson(webPkgFile, web);
}

console.log(`${set.icons.length} icons, ${set.aliases.length} legacy aliases`);
