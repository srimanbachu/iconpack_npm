# my-icons-svelte

2,181 line icons with a soft duotone body: a 1.25 stroke on a
24px grid, and every closed shape filled with a 46% tint of its colour.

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
| `color` | `string` | character colours | One colour for the whole icon (e.g. `currentColor`); the fill follows it |
| `strokeWidth` | `number \| string` | `1.25` | Stroke width on the 24px grid |
| `absoluteStrokeWidth` | `boolean` | `false` | Same stroke width in px at any size |
| `fillColor` | `string` | icon / `color` | Colour of the duotone fill |
| `fillOpacity` | `number` | `1` (`0.46` with `color`) | Strength of the duotone fill; `0` for pure line icons |

## License

ISC. Icon geometry is derived from [Lucide](https://lucide.dev) (ISC), redrawn
with a 1.25 stroke, duotone fills and character colours. See `LICENSE`.
