# my-icons-angular

2,181 line icons with a soft duotone body: a 1.25 stroke on a
24px grid, and every closed shape filled with a 46% tint of its colour.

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
| `color` | `string` | `currentColor` | Stroke colour; the fill follows it |
| `strokeWidth` | `number \| string` | `1.25` | Stroke width on the 24px grid |
| `absoluteStrokeWidth` | `boolean` | `false` | Same stroke width in px at any size |
| `fillColor` | `string` | `color` | Colour of the duotone fill |
| `fillOpacity` | `number` | `0.46` | Strength of the duotone fill; `0` for pure line icons |
| `label` | `string` | - | Accessible name; without it the icon is `aria-hidden` |

## License

ISC. Icon geometry is derived from [Lucide](https://lucide.dev) (ISC), redrawn
with a 1.25 stroke and duotone fills. See `LICENSE`.
