/**
 * One SVG element: tag name, geometry attributes and, optionally, the index
 * of its colour in the icon's `palette` (strokes default to 0, fills to 1).
 */
export type IconElement = readonly [tag: string, attrs: Readonly<Record<string, string>>, color?: number];

/**
 * A signature icon: coloured line work.
 * `stroke` is the line work. `fill` is an optional layer drawn beneath it -
 * empty for the generated set, used only by custom Figma overrides.
 * `palette` holds the icon's character colours: `[stroke, fill?, ...]`, in
 * shades for light backgrounds; `dark` holds the same colours, index for
 * index, in shades for dark backgrounds.
 */
export interface IconData {
  readonly name: string;
  readonly palette: readonly string[];
  readonly dark?: readonly string[];
  readonly fill: readonly IconElement[];
  readonly stroke: readonly IconElement[];
}

/**
 * Which shades to draw with.
 * - `auto`: both, as CSS `light-dark()`; the page's `color-scheme` picks one,
 *   so the icon follows a light/dark theme switch without re-rendering.
 * - `light` / `dark`: plain hex colours for that background.
 */
export type IconMode = 'auto' | 'light' | 'dark';

export interface IconOptions {
  /** Width and height in px. @default 24 */
  size?: number | string;
  /**
   * Draw the whole icon in one colour (e.g. `"currentColor"` to follow the
   * text colour). Leave unset to keep the icon's own character colours.
   */
  color?: string;
  /** Light or dark shades of the character colours. @default 'auto' */
  mode?: IconMode;
  /** Stroke width on the 24px grid. @default 1.25 */
  strokeWidth?: number | string;
  /** Keep the stroke width constant in px regardless of `size`. @default false */
  absoluteStrokeWidth?: boolean;
}
