# my-icons-vue

2,181 line icons with a soft duotone body: a 1.25 stroke on a
24px grid, and every closed shape filled with a 46% tint of its colour.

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
| `color` | `string` | `currentColor` | Stroke colour; the fill follows it |
| `strokeWidth` | `number \| string` | `1.25` | Stroke width on the 24px grid |
| `absoluteStrokeWidth` | `boolean` | `false` | Same stroke width in px at any size |
| `fillColor` | `string` | `color` | Colour of the duotone fill |
| `fillOpacity` | `number` | `0.46` | Strength of the duotone fill; `0` for pure line icons |

## License

ISC. Icon geometry is derived from [Lucide](https://lucide.dev) (ISC), redrawn
with a 1.25 stroke and duotone fills. See `LICENSE`.
