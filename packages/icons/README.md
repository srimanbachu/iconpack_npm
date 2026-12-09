# my-icons

2,181 line icons in colours that suit what they show: a
1.25 stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Pass `color` (e.g. `currentColor`) to draw any icon in one colour.

Framework-agnostic core: typed icon data, an SVG string renderer, a vanilla
DOM helper and the raw `.svg` files. Framework packages:
`my-icons-react`, `my-icons-vue`, `my-icons-svelte`, `my-icons-angular`.

```sh
npm install my-icons
```

```js
import { ChefHat, toSvg, createElement, replaceIcons, icons } from 'my-icons';

toSvg(ChefHat, { size: 20, color: '#82CBDF' });      // '<svg …>…</svg>'
document.body.append(createElement(ChefHat));         // live <svg> element

// <i data-icon="chef-hat"></i>  ->  <svg …>
replaceIcons(icons);
```

Raw files: `my-icons/svg/chef-hat.svg`. Metadata (names, tags, aliases):
`my-icons/meta.json`. Single icons: `import ChefHat from 'my-icons/icons/chef-hat'`.

## Options

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height in px |
| `color` | `string` | character colours | One colour for the whole icon (e.g. `currentColor`) |
| `strokeWidth` | `number \| string` | `1.25` | Stroke width on the 24px grid |
| `absoluteStrokeWidth` | `boolean` | `false` | Same stroke width in px at any size |

## License

ISC. Icon geometry is derived from [Lucide](https://lucide.dev) (ISC), redrawn
with a 1.25 stroke and character colours. See `LICENSE`.
