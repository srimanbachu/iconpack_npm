// Svelte package: one .svelte wrapper per icon around Icon.svelte. Svelte
// libraries ship component sources; the consumer's bundler compiles them.
import { join } from 'node:path';
import { pinCore } from './react.mjs';

export const dir = 'packages/svelte';

export function generate({ icons, aliases, brand, pkgDir, write, readJson, writeJson, previousNames }) {
  const gen = join(pkgDir, 'src/generated');
  const core = brand.packages.core;

  write(join(gen, 'core.js'), `export * from '${core}';\n`);
  write(join(gen, 'core.d.ts'), `export * from '${core}';\n`);

  for (const icon of icons) {
    write(
      join(gen, 'icons', `${icon.name}.svelte`),
      `<!-- ${icon.name} -->\n<script>\n  import Icon from '../../Icon.svelte';\n  import data from '${core}/icons/${icon.name}';\n</script>\n\n` +
        `<Icon icon={data} {...$$props}><slot /></Icon>\n`,
    );
  }

  const js = icons.map(
    (i) => `export { default as ${i.component}, default as ${i.component}Icon } from './icons/${i.name}.svelte';`,
  );
  const dts = ["import type { IconComponent } from '../index.js';", ''];
  for (const i of icons) dts.push(`export declare const ${i.component}: typeof IconComponent;`, `export declare const ${i.component}Icon: typeof IconComponent;`);
  js.push('', '// Older names, kept as aliases so existing imports keep working.');
  dts.push('', '// Older names, kept as aliases so existing imports keep working.');
  for (const a of aliases) {
    js.push(`export { default as ${a.component} } from './icons/${a.target}.svelte';`);
    dts.push(`export declare const ${a.component}: typeof IconComponent;`);
  }
  write(join(gen, 'icons.js'), js.join('\n') + '\n');
  write(join(gen, 'icons.d.ts'), dts.join('\n') + '\n');

  pinCore({ pkgDir, brand, readJson, writeJson, previousNames });
}
