#!/usr/bin/env node
// Refresh data/lucide-categories.json from the Lucide repository at the
// version pinned in package.json (lucide-static). Run after upgrading Lucide:
//
//   node scripts/fetch-categories.mjs
//
// Needs network + `tar`. The output is committed so normal builds are offline.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, LUCIDE_VERSION } from './lib/source.mjs';

const tmp = mkdtempSync(join(tmpdir(), 'lucide-'));
try {
  const tgz = join(tmp, 'lucide.tgz');
  const url = `https://codeload.github.com/lucide-icons/lucide/tar.gz/refs/tags/${LUCIDE_VERSION}`;
  console.log(`Downloading ${url}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  writeFileSync(tgz, Buffer.from(await res.arrayBuffer()));
  const base = `lucide-${LUCIDE_VERSION}`;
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
    join(ROOT, 'data/lucide-categories.json'),
    JSON.stringify({ lucide: LUCIDE_VERSION, categories, icons }) + '\n',
  );
  console.log(`✓ ${Object.keys(categories).length} categories, ${Object.keys(icons).length} icons`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
