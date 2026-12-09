// Brand config + the package names derived from it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './source.mjs';

export function loadBrand() {
  const brand = JSON.parse(readFileSync(join(ROOT, 'brand.config.json'), 'utf8'));
  const n = brand.name;
  return {
    ...brand,
    packages: {
      core: n,
      react: `${n}-react`,
      vue: `${n}-vue`,
      svelte: `${n}-svelte`,
      angular: `${n}-angular`,
    },
    // MiIcon for classPrefix "mi" - the Angular component class name.
    angularClass: brand.classPrefix[0].toUpperCase() + brand.classPrefix.slice(1) + 'Icon',
  };
}
