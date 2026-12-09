# my-icons-svelte

2,181 line icons in colours that suit what they show: a
1.25 stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Pass `color` (e.g. `currentColor`) to draw any icon in one colour.

```sh
npm install my-icons-svelte
```

```svelte
<script>
  import { ChefHat } from 'my-icons-svelte';
</script>

<ChefHat size={20} color="#82CBDF" />
```

Ships `.svelte` sources that run on Svelte 4 and Svelte 5. For the fastest
dev builds, import single icons: `import ChefHat from 'my-icons-svelte/icons/chef-hat.svelte'`.

## Props

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height in px |
| `color` | `string` | character colours | One colour for the whole icon (e.g. `currentColor`) |
| `strokeWidth` | `number \| string` | `1.25` | Stroke width on the 24px grid |
| `absoluteStrokeWidth` | `boolean` | `false` | Same stroke width in px at any size |

## License

ISC. Icon geometry is derived from [Lucide](https://lucide.dev) (ISC), redrawn
with a 1.25 stroke and character colours. See `LICENSE`.
