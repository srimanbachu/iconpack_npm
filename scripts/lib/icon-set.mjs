// Read the committed icon set (/icons) for the code generators.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, parseSignatureSvg } from './source.mjs';
import { componentName } from './names.mjs';
import { darkOf } from './colors.mjs';

export const ICONS_DIR = join(ROOT, 'icons');

/**
 * @returns {{ icons: { name: string, component: string, tags: string[], palette: string[], dark: string[], fill: any[], stroke: any[] }[],
 *            aliases: { alias: string, component: string, target: string }[], meta: any }}
 */
export function loadIconSet() {
  const meta = JSON.parse(readFileSync(join(ICONS_DIR, 'meta.json'), 'utf8'));
  const icons = Object.entries(meta.icons).map(([name, info]) => {
    const parsed = parseSignatureSvg(readFileSync(join(ICONS_DIR, `${name}.svg`), 'utf8'));
    return { name, component: info.component, tags: info.tags, ...toIconData(parsed) };
  });

  // Legacy Lucide names, de-duplicated against real icons and each other.
  const taken = new Set(icons.flatMap((i) => [i.component, `${i.component}Icon`]));
  const aliases = [];
  for (const [name, info] of Object.entries(meta.icons)) {
    for (const alias of info.aliases ?? []) {
      const component = componentName(alias);
      if (taken.has(component)) continue;
      taken.add(component);
      aliases.push({ alias, component, target: name });
    }
  }
  return { icons, aliases, meta };
}

/** Compact JS literal for icon geometry. */
export const literal = (value) => JSON.stringify(value).replace(/"([a-z][a-zA-Z0-9]*)":/g, '$1:');

const mostCommon = (colors) => {
  const counts = new Map();
  for (const c of colors) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
};

/**
 * Coloured elements -> compact package data: a palette `[stroke, fill?, ...]`,
 * its dark-mode twin `dark`,
 * and elements that name a palette index only when it differs from the
 * default (strokes 0, fills 1).
 * @param {import('./source.mjs').ColoredIcon} icon
 */
export function toIconData(icon) {
  const stroke0 = icon.main ?? mostCommon(icon.stroke.map((e) => e[2]));
  // Index 1 is reserved for the fill colour only when there is a fill layer
  // (custom overrides); the generated set is strokes only.
  const fill1 = mostCommon(icon.fill.map((e) => e[2]));
  const palette = fill1 ? [stroke0, fill1] : [stroke0];
  const indexOf = (c) => {
    let i = palette.indexOf(c);
    if (i < 0) i = palette.push(c) - 1;
    return i;
  };
  const encode = (els, fallback) =>
    els.map(([tag, attrs, c]) => {
      const i = indexOf(c);
      return i === fallback ? [tag, attrs] : [tag, attrs, i];
    });
  const stroke = encode(icon.stroke, 0);
  const fill = encode(icon.fill, 1);
  // The same palette, index for index, for dark backgrounds.
  const dark = palette.map(darkOf);
  return { palette, dark, fill, stroke };
}
