# floo-icons

2,181 line icons in colours that suit what they show: a
1.25 stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Every colour has a deep shade for light pages and a soft, bright shade for dark
ones. By default icons use CSS `light-dark()`, so they follow the page's
`color-scheme` (set `color-scheme: dark` on your dark theme). Pass
`mode="light"` or `mode="dark"` to pin one, or `color` (e.g.
`currentColor`) to draw any icon in one colour.

Framework-agnostic core: typed icon data, an SVG string renderer, a vanilla
DOM helper and the raw `.svg` files. Framework packages:
`floo-icons-react`, `floo-icons-vue`, `floo-icons-svelte`, `floo-icons-angular`.

```sh
npm install floo-icons
```

```js
import { ChefHat, toSvg, createElement, replaceIcons, icons } from 'floo-icons';

toSvg(ChefHat, { size: 20, color: '#82CBDF' });      // '<svg …>…</svg>'
document.body.append(createElement(ChefHat));         // live <svg> element

// <i data-icon="chef-hat"></i>  ->  <svg …>
replaceIcons(icons);
```

Raw files: `floo-icons/svg/chef-hat.svg`. Metadata (names, tags, aliases):
`floo-icons/meta.json`. Single icons: `import ChefHat from 'floo-icons/icons/chef-hat'`.

## Options

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height in px |
| `color` | `string` | character colours | One colour for the whole icon (e.g. `currentColor`) |
| `mode` | `'auto' | 'light' | 'dark'` | `'auto'` | Light or dark shades; `auto` follows the page's `color-scheme` |
| `strokeWidth` | `number \| string` | `1.25` | Stroke width on the 24px grid |
| `absoluteStrokeWidth` | `boolean` | `false` | Same stroke width in px at any size |

## Credits

Made by **Sriman**. Source code: [`srimanbachu/iconpack_npm`](https://github.com/srimanbachu/iconpack_npm) on GitHub.

ISC licensed. See `LICENSE`.
