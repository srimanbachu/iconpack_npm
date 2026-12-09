# my-icons-react

2,181 line icons with a soft duotone body: a 1.25 stroke on a
24px grid, and every closed shape filled with a 46% tint of its colour.

```sh
npm install my-icons-react
```

```tsx
import { ChefHat } from 'my-icons-react';

export function Menu() {
  return <ChefHat size={20} color="#82CBDF" />;
}
```

Every icon is a `forwardRef` component that accepts any SVG prop and works in
React Server Components. Each is also exported with an `Icon` suffix
(`ChefHatIcon`) to avoid clashes with names like `Link` or `Image`.
Render icon data dynamically with `import { Icon } from 'my-icons-react/icon'`.

Icons are hidden from assistive tech unless you give them a name
(`aria-label`, `aria-labelledby` or `title`).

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
