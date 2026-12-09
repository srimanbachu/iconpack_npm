/** One SVG element: tag name plus its geometry attributes. */
export type IconElement = readonly [tag: string, attrs: Readonly<Record<string, string>>];

/**
 * A signature icon.
 * `fill` is the duotone layer (closed shapes, drawn beneath, tinted);
 * `stroke` is the line work drawn on top.
 */
export interface IconData {
  readonly name: string;
  readonly fill: readonly IconElement[];
  readonly stroke: readonly IconElement[];
}

export interface IconOptions {
  /** Width and height in px. @default 24 */
  size?: number | string;
  /** Stroke colour. @default "currentColor" */
  color?: string;
  /** Stroke width on the 24px grid. @default 1.25 */
  strokeWidth?: number | string;
  /** Keep the stroke width constant in px regardless of `size`. @default false */
  absoluteStrokeWidth?: boolean;
  /** Colour of the duotone fill layer. @default same as `color` */
  fillColor?: string;
  /** Opacity of the duotone fill layer; 0 gives pure line icons. @default 0.46 */
  fillOpacity?: number | string;
}
