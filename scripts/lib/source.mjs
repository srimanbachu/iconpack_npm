// Loads the raw icon sources: Lucide (pinned via lucide-static) plus our
// hand-tuned overrides in /overrides, which always win.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSvg } from './svg.mjs';
import { toSignature } from './transform.mjs';

const require = createRequire(import.meta.url);
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OVERRIDES_DIR = join(ROOT, 'overrides');

const lucideDir = dirname(require.resolve('lucide-static/package.json'));
const lucideNodes = require('lucide-static/icon-nodes.json');
const lucideTags = require('lucide-static/tags.json');
export const LUCIDE_VERSION = require('lucide-static/package.json').version;

function overrideNames() {
  if (!existsSync(OVERRIDES_DIR)) return [];
  return readdirSync(OVERRIDES_DIR)
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.slice(0, -4));
}

/** Every icon name in the set, sorted. */
export function listIcons() {
  return [...new Set([...Object.keys(lucideNodes), ...overrideNames()])].sort();
}

/**
 * Parse a signature-format SVG (24px grid). A <g stroke="none"> holds the
 * duotone fill layer; every other drawable element is line work.
 * @returns {import('./transform.mjs').SignatureIcon}
 */
export function parseSignatureSvg(source) {
  const root = parseSvg(source);
  const fill = [];
  const stroke = [];
  const walk = (nodes, inFill) => {
    for (const node of nodes) {
      if (node.tag === 'g') {
        walk(node.children, inFill || node.attrs.stroke === 'none');
      } else if (['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon'].includes(node.tag)) {
        (inFill ? fill : stroke).push([node.tag, { ...node.attrs }]);
      }
    }
  };
  walk(root.children, false);
  return { fill, stroke };
}

/** @returns {import('./transform.mjs').SignatureIcon} */
export function loadSignatureIcon(name) {
  const override = join(OVERRIDES_DIR, `${name}.svg`);
  if (existsSync(override)) return parseSignatureSvg(readFileSync(override, 'utf8'));
  const node = lucideNodes[name];
  if (!node) throw new Error(`Unknown icon "${name}"`);
  return toSignature(node);
}

export function isOverridden(name) {
  return existsSync(join(OVERRIDES_DIR, `${name}.svg`));
}

export function tagsFor(name) {
  return lucideTags[name] ?? [];
}

/**
 * Lucide ships renamed icons as extra SVG files whose body is identical to
 * the canonical icon. Map every such alias to its canonical name so the
 * packages can keep exporting the old names.
 * @returns {Record<string, string>} alias -> canonical
 */
export function loadAliases() {
  const iconsDir = join(lucideDir, 'icons');
  const body = (file) =>
    readFileSync(join(iconsDir, file), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/class="[^"]*"/, '')
      .replace(/\s+/g, ' ')
      .trim();
  const canonicalByBody = new Map();
  for (const name of Object.keys(lucideNodes)) canonicalByBody.set(body(`${name}.svg`), name);
  const aliases = {};
  for (const file of readdirSync(iconsDir)) {
    const name = file.slice(0, -4);
    if (lucideNodes[name]) continue;
    const canonical = canonicalByBody.get(body(file));
    if (canonical) aliases[name] = canonical;
  }
  return aliases;
}
