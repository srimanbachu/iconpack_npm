// Loads the raw icon sources: the pinned upstream outline set plus our
// hand-tuned overrides in /overrides, which always win.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSvg } from './svg.mjs';
import { TONES, fillFor, elementTones } from './colors.mjs';

const require = createRequire(import.meta.url);
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const OVERRIDES_DIR = join(ROOT, 'overrides');

const categoryData = JSON.parse(readFileSync(join(ROOT, 'data/categories.json'), 'utf8'));

export function sourceVersion() {
  return require('lucide-static/package.json').version;
}

/** Category definitions: id -> { title, icon }. */
export const CATEGORIES = categoryData.categories;

/**
 * Resolve an icon's categories, following `$extends:<base>` links.
 * @returns {{ categories: string[], base?: string }}
 */
export function categoriesFor(name, seen = new Set()) {
  const raw = categoryData.icons[name] ?? [];
  const categories = [];
  let base;
  for (const c of raw) {
    if (c.startsWith('$extends:')) {
      const parent = c.slice('$extends:'.length);
      base ??= parent;
      if (!seen.has(parent)) {
        seen.add(parent);
        categories.push(...categoriesFor(parent, seen).categories);
      }
    } else categories.push(c);
  }
  return { categories: [...new Set(categories)], base };
}

function overrideNames() {
  if (!existsSync(OVERRIDES_DIR)) return [];
  return readdirSync(OVERRIDES_DIR)
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.slice(0, -4));
}

/** Every icon name in the set, sorted. */
export function listIcons() {
  const sourceNodes = require('lucide-static/icon-nodes.json');
  return [...new Set([...Object.keys(sourceNodes), ...overrideNames()])].sort();
}

/**
 * @typedef {[tag: string, attrs: Record<string, string>, color: string]} ColoredElement
 * @typedef {{ fill: ColoredElement[], stroke: ColoredElement[], main?: string }} ColoredIcon
 */

const DRAWABLE = ['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon'];
const isColor = (v) => typeof v === 'string' && v.startsWith('#');

/**
 * Parse a signature-format SVG (24px grid). A <g stroke="none"> holds the
 * duotone fill layer; every other drawable element is line work. Colours are
 * read per element (falling back to the group/root colour) and stripped from
 * the geometry. Monochrome files (currentColor) get the neutral tone.
 * @returns {ColoredIcon}
 */
export function parseSignatureSvg(source) {
  const root = parseSvg(source);
  const rootStroke = isColor(root.attrs.stroke) ? root.attrs.stroke.toUpperCase() : TONES.stone;
  const fill = [];
  const stroke = [];
  const walk = (nodes, inFill, groupFill) => {
    for (const node of nodes) {
      if (node.tag === 'g') {
        const fillLayer = inFill || node.attrs.stroke === 'none';
        walk(node.children, fillLayer, isColor(node.attrs.fill) ? node.attrs.fill.toUpperCase() : groupFill);
      } else if (DRAWABLE.includes(node.tag)) {
        const { stroke: s, fill: f, ...geometry } = node.attrs;
        if (inFill) {
          fill.push([node.tag, geometry, isColor(f) ? f.toUpperCase() : groupFill ?? fillFor(rootStroke)]);
        } else {
          const color = isColor(s) ? s.toUpperCase() : rootStroke;
          // Solid marks (dots) keep a fill marker; it follows the stroke colour.
          if (f && f !== 'none') geometry.fill = 'currentColor';
          stroke.push([node.tag, geometry, color]);
        }
      }
    }
  };
  walk(root.children, false, undefined);
  return { fill, stroke, main: rootStroke };
}

/**
 * The signature icon with character colours.
 * @returns {ColoredIcon}
 */
export function loadSignatureIcon(name) {
  const override = join(OVERRIDES_DIR, `${name}.svg`);
  if (existsSync(override)) return parseSignatureSvg(readFileSync(override, 'utf8'));
  const node = require('lucide-static/icon-nodes.json')[name];
  if (!node) throw new Error(`Unknown icon "${name}"`);
  const { categories, base } = categoriesFor(name);
  const { tones, main } = elementTones(name, node, { categories, base });
  // Line icons: coloured strokes only, no fill layer.
  return {
    stroke: node.map(([tag, attrs], i) => [tag, { ...attrs }, TONES[tones[i]]]),
    fill: [],
    main: TONES[main],
  };
}

export function isOverridden(name) {
  return existsSync(join(OVERRIDES_DIR, `${name}.svg`));
}

export function tagsFor(name) {
  return require('lucide-static/tags.json')[name] ?? [];
}

/**
 * The upstream set ships renamed icons as extra SVG files whose body is identical to
 * the canonical icon. Map every such alias to its canonical name so the
 * packages can keep exporting the old names.
 * @returns {Record<string, string>} alias -> canonical
 */
export function loadAliases() {
  const sourceDir = dirname(require.resolve('lucide-static/package.json'));
  const sourceNodes = require('lucide-static/icon-nodes.json');
  const iconsDir = join(sourceDir, 'icons');
  const body = (file) =>
    readFileSync(join(iconsDir, file), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/class="[^"]*"/, '')
      .replace(/\s+/g, ' ')
      .trim();
  const canonicalByBody = new Map();
  for (const name of Object.keys(sourceNodes)) canonicalByBody.set(body(`${name}.svg`), name);
  const aliases = {};
  for (const file of readdirSync(iconsDir)) {
    const name = file.slice(0, -4);
    if (sourceNodes[name]) continue;
    const canonical = canonicalByBody.get(body(file));
    if (canonical) aliases[name] = canonical;
  }
  return aliases;
}
