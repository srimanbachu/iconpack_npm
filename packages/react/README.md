# floo-icons-react

2,181 line icons in colours that suit what they show: a
1.25 stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Every colour has a deep shade for light pages and a soft, bright shade for dark
ones. By default icons use CSS `light-dark()`, so they follow the page's
`color-scheme` (set `color-scheme: dark` on your dark theme). Pass
`mode="light"` or `mode="dark"` to pin one, or `color` (e.g.
`currentColor`) to draw any icon in one colour.

```sh
npm install floo-icons-react
```

```tsx
import { ChefHat } from 'floo-icons-react';

export function Menu() {
  return <ChefHat size={20} color="#82CBDF" />;
}
```

Every icon is a `forwardRef` component that accepts any SVG prop and works in
React Server Components. Each is also exported with an `Icon` suffix
(`ChefHatIcon`) to avoid clashes with names like `Link` or `Image`.
Render icon data dynamically with `import { Icon } from 'floo-icons-react/icon'`.

Icons are hidden from assistive tech unless you give them a name
(`aria-label`, `aria-labelledby` or `title`).

## Props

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
