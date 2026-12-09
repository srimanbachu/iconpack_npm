#!/usr/bin/env node
// Regenerate /icons from Lucide + /overrides.
//
//   npm run icons:sync            # all icons
//   npm run icons:sync -- a b     # only icons whose name starts with a or b
//
// /icons/<name>.svg is the committed source of truth for every package; it
// is plain, standalone SVG so it can also be copied straight into designs.
// /icons/meta.json holds names, tags and aliases for search and codegen.

import { writeFileSync, mkdirSync, readdirSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderSvg } from './lib/render.mjs';
import { listIcons, loadSignatureIcon, tagsFor, loadAliases, isOverridden, categoriesFor, CATEGORIES, ROOT, LUCIDE_VERSION } from './lib/source.mjs';
import { mainColor } from './lib/render.mjs';
import { componentName } from './lib/names.mjs';

const brand = JSON.parse(readFileSync(join(ROOT, 'brand.config.json'), 'utf8'));
const outDir = join(ROOT, 'icons');
const prefixes = process.argv.slice(2);
const selected = (name) => !prefixes.length || prefixes.some((p) => name.startsWith(p));

mkdirSync(outDir, { recursive: true });
const names = listIcons();

// Remove icons that no longer exist upstream (full sync only).
if (!prefixes.length) {
  const keep = new Set(names.map((n) => `${n}.svg`));
  for (const f of readdirSync(outDir)) if (f.endsWith('.svg') && !keep.has(f)) rmSync(join(outDir, f));
}

let written = 0;
for (const name of names) {
  if (!selected(name)) continue;
  const svg = renderSvg(loadSignatureIcon(name), { strokeWidth: brand.defaults.strokeWidth });
  writeFileSync(join(outDir, `${name}.svg`), svg);
  written++;
}

// meta.json is always rebuilt for the icons present on disk so partial
// syncs keep it consistent with the committed SVGs.
const onDisk = new Set(readdirSync(outDir).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)));
const aliases = loadAliases();
const aliasesByIcon = {};
for (const [alias, canonical] of Object.entries(aliases)) {
  if (onDisk.has(alias)) continue; // a real icon wins over an alias
  (aliasesByIcon[canonical] ??= []).push(alias);
}
const icons = {};
for (const name of names.filter((n) => onDisk.has(n))) {
  const icon = loadSignatureIcon(name);
  icons[name] = {
    component: componentName(name),
    categories: categoriesFor(name).categories,
    color: mainColor(icon),
    ...(new Set(icon.stroke.map((e) => e[2])).size > 1 ? { multicolor: true } : {}),
    tags: tagsFor(name),
    ...(aliasesByIcon[name] ? { aliases: aliasesByIcon[name].sort() } : {}),
    ...(isOverridden(name) ? { custom: true } : {}),
  };
}
const metaPath = join(outDir, 'meta.json');
const previous = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : {};
writeFileSync(
  metaPath,
  JSON.stringify(
    { source: { lucide: LUCIDE_VERSION }, count: Object.keys(icons).length, categories: CATEGORIES, icons },
    null,
    2,
  ) + '\n',
);
const delta = Object.keys(icons).length - (previous.count ?? 0);
console.log(`✓ wrote ${written} icons, meta has ${Object.keys(icons).length} (${delta >= 0 ? '+' : ''}${delta})`);
