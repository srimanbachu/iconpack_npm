# my-icons-angular

2,181 line icons in colours that suit what they show: a
1.25 stroke on a 24px grid, a light brown cup, a green leaf, a red alarm.
Pass `color` (e.g. `currentColor`) to draw any icon in one colour.

```sh
npm install my-icons-angular
```

```ts
import { Component } from '@angular/core';
import { IconComponent, ChefHat } from 'my-icons-angular';

@Component({
  selector: 'app-menu',
  imports: [IconComponent],
  template: `<mi-icon [icon]="ChefHat" [size]="20" color="#82CBDF" />`,
})
export class MenuComponent {
  protected readonly ChefHat = ChefHat;
}
```

A standalone component for Angular 17+. Icons are plain data objects, so the
ones you don't import are tree-shaken. `MiIcon` is an alias of
`IconComponent`.

## Inputs

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `size` | `number \| string` | `24` | Width and height in px |
| `color` | `string` | character colours | One colour for the whole icon (e.g. `currentColor`) |
| `strokeWidth` | `number \| string` | `1.25` | Stroke width on the 24px grid |
| `absoluteStrokeWidth` | `boolean` | `false` | Same stroke width in px at any size |
| `label` | `string` | - | Accessible name; without it the icon is `aria-hidden` |

## License

ISC. Icon geometry is derived from [Lucide](https://lucide.dev) (ISC), redrawn
with a 1.25 stroke and character colours. See `LICENSE`.
