import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  Renderer2,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  type OnChanges,
} from '@angular/core';
import { resolveIcon, type IconData, type IconElement } from './generated/core';
import { ICON_SELECTOR } from './generated/config';

/**
 * Renders a signature icon.
 *
 * ```ts
 * import { IconComponent, ChefHat } from 'my-icons-angular';
 *
 * @Component({
 *   imports: [IconComponent],
 *   template: `<mi-icon [icon]="ChefHat" [size]="20" />`,
 * })
 * export class Example { ChefHat = ChefHat; }
 * ```
 */
@Component({
  selector: ICON_SELECTOR,
  standalone: true,
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // No stylesheet: avoids _ngcontent attributes on every generated node.
  encapsulation: ViewEncapsulation.None,
  host: { style: 'display: inline-flex; line-height: 0' },
})
export class IconComponent implements OnChanges {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  /** Icon data, e.g. `ChefHat` imported from this package. */
  @Input({ required: true }) icon!: IconData;
  /** Width and height in px. Default 24. */
  @Input() size?: number | string;
  /** One colour for the whole icon (e.g. `currentColor`). Unset keeps the character colours. */
  @Input() color?: string;
  /** Stroke width on the 24px grid. Default 1.25. */
  @Input() strokeWidth?: number | string;
  /** Keep the stroke width constant in px regardless of `size`. */
  @Input({ transform: booleanAttribute }) absoluteStrokeWidth = false;
  /** Colour of the duotone fill layer. Defaults to the icon's fills, or `color`. */
  @Input() fillColor?: string;
  /** Opacity of the duotone fill layer; 0 for pure line icons. Default 1 (0.46 with `color`). */
  @Input() fillOpacity?: number | string;
  /** Accessible name. Without it the icon is hidden from assistive tech. */
  @Input() label?: string;

  ngOnChanges(): void {
    const r = resolveIcon(this.icon, {
      size: this.size,
      color: this.color,
      strokeWidth: this.strokeWidth,
      absoluteStrokeWidth: this.absoluteStrokeWidth,
      fillColor: this.fillColor,
      fillOpacity: this.fillOpacity,
    });

    const host = this.host.nativeElement;
    for (const child of Array.from(host.childNodes)) this.renderer.removeChild(host, child);

    const svg = this.create('svg', r.svg);
    if (this.label) {
      this.renderer.setAttribute(svg, 'role', 'img');
      this.renderer.setAttribute(svg, 'aria-label', this.label);
    } else {
      this.renderer.setAttribute(svg, 'aria-hidden', 'true');
    }
    if (r.fillGroup) {
      const g = this.create('g', r.fillGroup);
      r.fill.forEach(([tag, attrs]: IconElement) => this.renderer.appendChild(g, this.create(tag, attrs)));
      this.renderer.appendChild(svg, g);
    }
    r.stroke.forEach(([tag, attrs]: IconElement) => this.renderer.appendChild(svg, this.create(tag, attrs)));
    this.renderer.appendChild(host, svg);
  }

  private create(tag: string, attrs: Readonly<Record<string, string | number>>): Element {
    const el = this.renderer.createElement(tag, 'svg') as Element;
    for (const [name, value] of Object.entries(attrs)) {
      if (name !== 'xmlns') this.renderer.setAttribute(el, name, String(value));
    }
    return el;
  }
}
