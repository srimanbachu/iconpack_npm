// React package: one forwardRef component per icon, bound to core data.
import { join } from 'node:path';

export const dir = 'packages/react';

export function generate({ icons, aliases, brand, pkgDir, write, readJson, writeJson, previousNames }) {
  const gen = join(pkgDir, 'src/generated');
  const core = brand.packages.core;

  // Hand-written sources import core through this shim so a rename only
  // touches generated code.
  write(join(gen, 'core.ts'), `export * from '${core}';\n`);

  for (const icon of icons) {
    write(
      join(gen, 'icons', `${icon.name}.ts`),
      `import data from '${core}/icons/${icon.name}';\n` +
        `import { createIcon } from '../../create-icon.js';\n\n` +
        `/** ${icon.name} - https://www.npmjs.com/package/${core} */\n` +
        `const ${icon.component} = createIcon(data, '${icon.component}');\n\n` +
        `export default ${icon.component};\n`,
    );
  }

  const lines = icons.map(
    (i) => `export { default as ${i.component}, default as ${i.component}Icon } from './icons/${i.name}.js';`,
  );
  lines.push('', '// Older names, kept as aliases so existing imports keep working.');
  for (const a of aliases) lines.push(`export { default as ${a.component} } from './icons/${a.target}.js';`);
  write(join(gen, 'icons.ts'), lines.join('\n') + '\n');

  pinCore({ pkgDir, brand, readJson, writeJson, previousNames });
}

/**
 * Depend on the exact core version so geometry never drifts. Drops the old
 * core dependency after a brand rename (`previousNames`).
 */
export function pinCore({ pkgDir, brand, readJson, writeJson, previousNames = new Set() }) {
  const file = join(pkgDir, 'package.json');
  const pkg = readJson(file);
  const deps = Object.fromEntries(
    Object.entries(pkg.dependencies ?? {}).filter(
      ([name]) => !previousNames.has(name) && (!name.startsWith(brand.name) || name === brand.packages.core),
    ),
  );
  deps[brand.packages.core] = brand.version;
  pkg.dependencies = deps;
  writeJson(file, pkg);
}
