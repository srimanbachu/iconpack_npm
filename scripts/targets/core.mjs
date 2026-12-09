// Core package: typed icon data modules + raw SVG files + meta.json.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ICONS_DIR, literal } from '../lib/icon-set.mjs';
import { parseSignatureSvg } from '../lib/source.mjs';
import { renderSvg, toDark } from '../lib/render.mjs';

export const dir = 'packages/icons';

export function generate({ icons, aliases, brand, pkgDir, write }) {
  const gen = join(pkgDir, 'src/generated');

  write(
    join(gen, 'brand.ts'),
    `export const brand = ${JSON.stringify({ classPrefix: brand.classPrefix, defaults: brand.defaults }, null, 2)} as const;\n`,
  );

  for (const icon of icons) {
    write(
      join(gen, 'icons', `${icon.name}.ts`),
      `import type { IconData } from '../../types.js';\n\n` +
        `/** ${icon.name}${icon.tags.length ? ` - ${icon.tags.slice(0, 8).join(', ')}` : ''} */\n` +
        `const ${icon.component}: IconData = ${literal({ name: icon.name, palette: icon.palette, dark: icon.dark, fill: icon.fill, stroke: icon.stroke })};\n\n` +
        `export default ${icon.component};\n`,
    );
  }

  const lines = icons.map((i) => `export { default as ${i.component} } from './icons/${i.name}.js';`);
  lines.push('', '// Older names, kept as aliases so existing imports keep working.');
  for (const a of aliases) lines.push(`export { default as ${a.component} } from './icons/${a.target}.js';`);
  write(join(gen, 'icons.ts'), lines.join('\n') + '\n');

  // Raw SVGs (light shades, plus svg/dark/) + metadata.
  rmSync(join(pkgDir, 'svg'), { recursive: true, force: true });
  mkdirSync(join(pkgDir, 'svg'), { recursive: true });
  mkdirSync(join(pkgDir, 'svg/dark'), { recursive: true });
  for (const icon of icons) {
    const filename = `${icon.name}.svg`;
    const svg = readFileSync(join(ICONS_DIR, filename), 'utf8');
    writeFileSync(join(pkgDir, 'svg', filename), svg);
    const source = parseSignatureSvg(svg);
    writeFileSync(join(pkgDir, 'svg/dark', `${icon.name}.svg`), renderSvg(toDark(source), { strokeWidth: brand.defaults.strokeWidth }));
  }
  cpSync(join(ICONS_DIR, 'meta.json'), join(pkgDir, 'meta.json'));
}
