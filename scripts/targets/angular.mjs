// Angular package: a single standalone component plus re-exported core
// data. Built with ng-packagr (partial Ivy compilation) so it works in any
// Angular >= 17 application.
import { join } from 'node:path';
import { pinCore } from './react.mjs';

export const dir = 'packages/angular';

export function generate({ icons, aliases, brand, pkgDir, write, readJson, writeJson, previousNames }) {
  const gen = join(pkgDir, 'src/generated');
  const core = brand.packages.core;

  // Explicit names: ng-packagr's d.ts bundler cannot follow core's
  // `export * as icons` namespace re-export.
  write(
    join(gen, 'core.ts'),
    `export { resolveIcon, toSvg } from '${core}';\nexport type { IconData, IconElement, IconOptions } from '${core}';\n`,
  );
  const names = [...icons.map((i) => i.component), ...aliases.map((a) => a.component)];
  write(join(gen, 'icons.ts'), `export {\n${names.map((n) => `  ${n},`).join('\n')}\n} from '${core}';\n`);
  write(join(gen, 'config.ts'), `export const ICON_SELECTOR = '${brand.angularSelector}';\n`);
  write(
    join(gen, 'aliases.ts'),
    `/** Brand-named alias of IconComponent. */\nexport { IconComponent as ${brand.angularClass} } from '../icon.component';\n`,
  );

  const ngPackage = join(pkgDir, 'ng-package.json');
  const ng = readJson(ngPackage);
  ng.allowedNonPeerDependencies = [core];
  writeJson(ngPackage, ng);

  pinCore({ pkgDir, brand, readJson, writeJson, previousNames });
}
