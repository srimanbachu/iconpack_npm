// Read the committed icon set (/icons) for the code generators.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, parseSignatureSvg } from './source.mjs';
import { componentName } from './names.mjs';

export const ICONS_DIR = join(ROOT, 'icons');

/**
 * @returns {{ icons: { name: string, component: string, tags: string[], fill: any[], stroke: any[] }[],
 *            aliases: { alias: string, component: string, target: string }[], meta: any }}
 */
export function loadIconSet() {
  const meta = JSON.parse(readFileSync(join(ICONS_DIR, 'meta.json'), 'utf8'));
  const icons = Object.entries(meta.icons).map(([name, info]) => {
    const { fill, stroke } = parseSignatureSvg(readFileSync(join(ICONS_DIR, `${name}.svg`), 'utf8'));
    return { name, component: info.component, tags: info.tags, fill, stroke };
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
