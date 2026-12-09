#!/usr/bin/env node
// Refresh data/categories.json from the upstream repository at the
// version pinned in package.json. Run after upgrading the source set:
//
//   node scripts/fetch-categories.mjs
//
// Needs network + `tar`. The output is committed so normal builds are offline.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, sourceVersion } from './lib/source.mjs';

const version = sourceVersion();
const tmp = mkdtempSync(join(tmpdir(), "icon-source-"));
try {
  const tgz = join(tmp, "source.tgz");
  const url = `https://codeload.github.com/lucide-icons/lucide/tar.gz/refs/tags/${version}`;
  console.log(`Downloading ${url}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  writeFileSync(tgz, Buffer.from(await res.arrayBuffer()));
  const base = `lucide-${version}`;
  execFileSync('tar', ['xzf', tgz, '-C', tmp, '--include', `${base}/icons/*.json`, '--include', `${base}/categories/*.json`]);

  const categories = {};
  for (const f of readdirSync(join(tmp, base, 'categories')).sort()) {
    const { title, icon } = JSON.parse(readFileSync(join(tmp, base, 'categories', f), 'utf8'));
    categories[f.slice(0, -5)] = { title, icon };
  }
  const icons = {};
  for (const f of readdirSync(join(tmp, base, 'icons')).sort()) {
    icons[f.slice(0, -5)] = JSON.parse(readFileSync(join(tmp, base, 'icons', f), 'utf8')).categories ?? [];
  }
  mkdirSync(join(ROOT, 'data'), { recursive: true });
  writeFileSync(
    join(ROOT, 'data/categories.json'),
    JSON.stringify({ version, categories, icons }) + '\n',
  );
  console.log(`✓ ${Object.keys(categories).length} categories, ${Object.keys(icons).length} icons`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
