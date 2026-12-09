// Core package: typed icon data modules + raw SVG files + meta.json.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ICONS_DIR, literal } from '../lib/icon-set.mjs';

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
        `const ${icon.component}: IconData = ${literal({ name: icon.name, palette: icon.palette, fill: icon.fill, stroke: icon.stroke })};\n\n` +
        `export default ${icon.component};\n`,
    );
  }

  const lines = icons.map((i) => `export { default as ${i.component} } from './icons/${i.name}.js';`);
  lines.push('', '// Legacy Lucide names, kept for drop-in migration.');
  for (const a of aliases) lines.push(`export { default as ${a.component} } from './icons/${a.target}.js';`);
  write(join(gen, 'icons.ts'), lines.join('\n') + '\n');

  // Raw SVGs + metadata ship as-is.
  rmSync(join(pkgDir, 'svg'), { recursive: true, force: true });
  mkdirSync(join(pkgDir, 'svg'), { recursive: true });
  for (const icon of icons) cpSync(join(ICONS_DIR, `${icon.name}.svg`), join(pkgDir, 'svg', `${icon.name}.svg`));
  cpSync(join(ICONS_DIR, 'meta.json'), join(pkgDir, 'meta.json'));
}
