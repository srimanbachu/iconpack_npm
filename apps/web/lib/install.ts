import { brand } from './generated/packages';

export type Framework = 'react' | 'vue' | 'svelte' | 'angular' | 'vanilla';

export const FRAMEWORKS: { id: Framework; label: string; pkg: string }[] = [
  { id: 'react', label: 'React', pkg: brand.packages.react },
  { id: 'vue', label: 'Vue', pkg: brand.packages.vue },
  { id: 'svelte', label: 'Svelte', pkg: brand.packages.svelte },
  { id: 'angular', label: 'Angular', pkg: brand.packages.angular },
  { id: 'vanilla', label: 'Vanilla JS', pkg: brand.packages.core },
];

export const installCommand = (fw: Framework) => `npm install ${FRAMEWORKS.find((f) => f.id === fw)!.pkg}`;

const p = brand.packages;

export const USAGE: Record<Framework, { file: string; code: string; note: string }> = {
  react: {
    file: 'Menu.tsx',
    note: 'Every icon is a component that forwards refs and accepts any SVG prop. Unused icons are tree-shaken.',
    code: `import { Coffee, Leaf } from '${p.react}';

export function Menu() {
  return (
    <>
      {/* Character colours: a light brown cup */}
      <Coffee size={20} />
      {/* One colour: follows the text */}
      <Leaf size={20} color="currentColor" />
    </>
  );
}`,
  },
  vue: {
    file: 'Menu.vue',
    note: 'Works with Vue 3.3+. Attributes such as class and style merge onto the <svg>.',
    code: `<script setup>
import { Coffee, Leaf } from '${p.vue}';
</script>

<template>
  <Coffee :size="20" />
  <Leaf :size="20" color="currentColor" />
</template>`,
  },
  svelte: {
    file: 'Menu.svelte',
    note: 'Ships .svelte sources and runs on Svelte 4 and Svelte 5.',
    code: `<script>
  import { Coffee, Leaf } from '${p.svelte}';
</script>

<Coffee size={20} />
<Leaf size={20} color="currentColor" />`,
  },
  angular: {
    file: 'menu.component.ts',
    note: 'A standalone component for Angular 17+. Icon data is plain objects, so unused icons are tree-shaken.',
    code: `import { Component } from '@angular/core';
import { IconComponent, Coffee, Leaf } from '${p.angular}';

@Component({
  selector: 'app-menu',
  imports: [IconComponent],
  template: \`
    <${brand.angularSelector} [icon]="Coffee" [size]="20" />
    <${brand.angularSelector} [icon]="Leaf" [size]="20" color="currentColor" />
  \`,
})
export class MenuComponent {
  protected readonly Coffee = Coffee;
  protected readonly Leaf = Leaf;
}`,
  },
  vanilla: {
    file: 'main.js',
    note: `No framework needed. Raw files are also available at ${p.core}/svg/<name>.svg.`,
    code: `import { Coffee, toSvg, createElement } from '${p.core}';

// As a string (templates, server rendering, email)
const markup = toSvg(Coffee, { size: 20 });

// As a DOM node, in one colour
document.body.append(createElement(Coffee, { size: 20, color: 'currentColor' }));`,
  },
};

export const PROPS: { name: string; type: string; fallback: string; description: string }[] = [
  { name: 'size', type: 'number | string', fallback: String(brand.defaults.size), description: 'Width and height in px.' },
  {
    name: 'color',
    type: 'string',
    fallback: 'character colours',
    description: 'Draw the icon in one colour, e.g. currentColor. The fill follows it.',
  },
  {
    name: 'strokeWidth',
    type: 'number | string',
    fallback: String(brand.defaults.strokeWidth),
    description: 'Stroke width on the 24px grid.',
  },
  {
    name: 'absoluteStrokeWidth',
    type: 'boolean',
    fallback: 'false',
    description: 'Keep the stroke the same width in px at any size.',
  },
  { name: 'fillColor', type: 'string', fallback: 'icon / color', description: 'Colour of the duotone fill.' },
  {
    name: 'fillOpacity',
    type: 'number',
    fallback: `1 (${brand.defaults.fillOpacity} with color)`,
    description: 'Strength of the duotone fill. 0 gives pure line icons.',
  },
];
