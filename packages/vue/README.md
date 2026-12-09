# my-icons-vue

2,181 line icons in colours that suit what they show: a
1.25 stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Pass `color` (e.g. `currentColor`) to draw any icon in one colour.

```sh
npm install my-icons-vue
```

```vue
<script setup>
import { ChefHat } from 'my-icons-vue';
</script>

<template>
  <ChefHat :size="20" color="#82CBDF" />
</template>
```

For Vue 3.3+. `class`, `style` and other attributes merge onto the `<svg>`.
Use `<Icon :icon="data" />` to render icon data dynamically.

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
