/**
 * One SVG element: tag name, geometry attributes and, optionally, the index
 * of its colour in the icon's `palette` (strokes default to 0, fills to 1).
 */
export type IconElement = readonly [tag: string, attrs: Readonly<Record<string, string>>, color?: number];

/**
 * A signature icon: coloured line work.
 * `stroke` is the line work. `fill` is an optional layer drawn beneath it -
 * empty for the generated set, used only by custom Figma overrides.
 * `palette` holds the icon's character colours: `[stroke, fill?, ...]`.
 */
export interface IconData {
  readonly name: string;
  readonly palette: readonly string[];
  readonly fill: readonly IconElement[];
  readonly stroke: readonly IconElement[];
}

export interface IconOptions {
  /** Width and height in px. @default 24 */
  size?: number | string;
  /**
   * Draw the whole icon in one colour (e.g. `"currentColor"` to follow the
   * text colour). Leave unset to keep the icon's own character colours.
   */
  color?: string;
  /** Stroke width on the 24px grid. @default 1.25 */
  strokeWidth?: number | string;
  /** Keep the stroke width constant in px regardless of `size`. @default false */
  absoluteStrokeWidth?: boolean;
}
