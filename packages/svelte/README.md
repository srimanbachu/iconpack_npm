# floo-icons-svelte

2,181 line icons in colours that suit what they show: a
1.25 stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Every colour has a deep shade for light pages and a soft, bright shade for dark
ones. By default icons use CSS `light-dark()`, so they follow the page's
`color-scheme` (set `color-scheme: dark` on your dark theme). Pass
`mode="light"` or `mode="dark"` to pin one, or `color` (e.g.
`currentColor`) to draw any icon in one colour.

```sh
npm install floo-icons-svelte
```

```svelte
<script>
  import { ChefHat } from 'floo-icons-svelte';
</script>

<ChefHat size={20} color="#82CBDF" />
```

Ships `.svelte` sources that run on Svelte 4 and Svelte 5. For the fastest
dev builds, import single icons: `import ChefHat from 'floo-icons-svelte/icons/chef-hat.svelte'`.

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
