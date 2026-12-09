// README for each published package (shown on npmjs.com). Generated so
// package names and defaults always match brand.config.json.

const props = (b, extra = '') => `| Prop | Type | Default | |
| --- | --- | --- | --- |
| \`size\` | \`number \\| string\` | \`${b.defaults.size}\` | Width and height in px |
| \`color\` | \`string\` | character colours | One colour for the whole icon (e.g. \`currentColor\`) |
| \`mode\` | \`'auto' \| 'light' \| 'dark'\` | \`'auto'\` | Light or dark shades; \`auto\` follows the page's \`color-scheme\` |
| \`strokeWidth\` | \`number \\| string\` | \`${b.defaults.strokeWidth}\` | Stroke width on the 24px grid |
| \`absoluteStrokeWidth\` | \`boolean\` | \`false\` | Same stroke width in px at any size |
${extra}`;

const repoName = (url) => url.replace(/^https?:\/\/github\.com\//, '');

const footer = (b) => `## Credits

Made by **${b.author}**. Source code: [\`${repoName(b.repository)}\`](${b.repository}) on GitHub.

ISC licensed. See \`LICENSE\`.
`;

const intro = (b, count, what) => `# ${what}

${count.toLocaleString('en-US')} line icons in colours that suit what they show: a
${b.defaults.strokeWidth} stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Every colour has a deep shade for light pages and a soft, bright shade for dark
ones. By default icons use CSS \`light-dark()\`, so they follow the page's
\`color-scheme\` (set \`color-scheme: dark\` on your dark theme). Pass
\`mode="light"\` or \`mode="dark"\` to pin one, or \`color\` (e.g.
\`currentColor\`) to draw any icon in one colour.
`;

export function readmeFor(target, b, count) {
  const p = b.packages;
  switch (target) {
    case 'core':
      return `${intro(b, count, p.core)}
Framework-agnostic core: typed icon data, an SVG string renderer, a vanilla
DOM helper and the raw \`.svg\` files. Framework packages:
\`${p.react}\`, \`${p.vue}\`, \`${p.svelte}\`, \`${p.angular}\`.

\`\`\`sh
npm install ${p.core}
\`\`\`

\`\`\`js
import { ChefHat, toSvg, createElement, replaceIcons, icons } from '${p.core}';

toSvg(ChefHat, { size: 20, color: '#82CBDF' });      // '<svg …>…</svg>'
document.body.append(createElement(ChefHat));         // live <svg> element

// <i data-icon="chef-hat"></i>  ->  <svg …>
replaceIcons(icons);
\`\`\`

Raw files: \`${p.core}/svg/chef-hat.svg\`. Metadata (names, tags, aliases):
\`${p.core}/meta.json\`. Single icons: \`import ChefHat from '${p.core}/icons/chef-hat'\`.

## Options

${props(b)}
${footer(b)}`;

    case 'react':
      return `${intro(b, count, p.react)}
\`\`\`sh
npm install ${p.react}
\`\`\`

\`\`\`tsx
import { ChefHat } from '${p.react}';

export function Menu() {
  return <ChefHat size={20} color="#82CBDF" />;
}
\`\`\`

Every icon is a \`forwardRef\` component that accepts any SVG prop and works in
React Server Components. Each is also exported with an \`Icon\` suffix
(\`ChefHatIcon\`) to avoid clashes with names like \`Link\` or \`Image\`.
Render icon data dynamically with \`import { Icon } from '${p.react}/icon'\`.

Icons are hidden from assistive tech unless you give them a name
(\`aria-label\`, \`aria-labelledby\` or \`title\`).

## Props

${props(b)}
${footer(b)}`;

    case 'vue':
      return `${intro(b, count, p.vue)}
\`\`\`sh
npm install ${p.vue}
\`\`\`

\`\`\`vue
<script setup>
import { ChefHat } from '${p.vue}';
</script>

<template>
  <ChefHat :size="20" color="#82CBDF" />
</template>
\`\`\`

For Vue 3.3+. \`class\`, \`style\` and other attributes merge onto the \`<svg>\`.
Use \`<Icon :icon="data" />\` to render icon data dynamically.

## Props

${props(b)}
${footer(b)}`;

    case 'svelte':
      return `${intro(b, count, p.svelte)}
\`\`\`sh
npm install ${p.svelte}
\`\`\`

\`\`\`svelte
<script>
  import { ChefHat } from '${p.svelte}';
</script>

<ChefHat size={20} color="#82CBDF" />
\`\`\`

Ships \`.svelte\` sources that run on Svelte 4 and Svelte 5. For the fastest
dev builds, import single icons: \`import ChefHat from '${p.svelte}/icons/chef-hat.svelte'\`.

## Props

${props(b)}
${footer(b)}`;

    case 'angular':
      return `${intro(b, count, p.angular)}
\`\`\`sh
npm install ${p.angular}
\`\`\`

\`\`\`ts
import { Component } from '@angular/core';
import { IconComponent, ChefHat } from '${p.angular}';

@Component({
  selector: 'app-menu',
  imports: [IconComponent],
  template: \`<${b.angularSelector} [icon]="ChefHat" [size]="20" color="#82CBDF" />\`,
})
export class MenuComponent {
  protected readonly ChefHat = ChefHat;
}
\`\`\`

A standalone component for Angular 17+. Icons are plain data objects, so the
ones you don't import are tree-shaken. \`${b.angularClass}\` is an alias of
\`IconComponent\`.

## Inputs

${props(b, '| `label` | `string` | - | Accessible name; without it the icon is `aria-hidden` |\n')}
${footer(b)}`;
    default:
      throw new Error(`No README for ${target}`);
  }
}
