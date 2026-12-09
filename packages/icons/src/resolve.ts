import { CLASS_PREFIX, DEFAULT_FILL_OPACITY, DEFAULT_SIZE, DEFAULT_STROKE_WIDTH } from './defaults.js';
import type { IconData, IconElement, IconOptions } from './types.js';

type Attrs = Readonly<Record<string, string>>;
export type ResolvedElement = readonly [tag: string, attrs: Attrs];

export interface ResolvedIcon {
  /** Attributes for the root <svg>. */
  svg: Record<string, string | number>;
  /** Attributes for the fill <g>, or null when the layer is hidden. */
  fillGroup: Record<string, string | number> | null;
  /** Fill shapes with their colours applied. */
  fill: readonly ResolvedElement[];
  /** Line work with their colours applied. */
  stroke: readonly ResolvedElement[];
}

/**
 * Turn options into concrete attributes. Every framework binding renders
 * from this so they all behave identically.
 *
 * Without `color` the icon keeps its character colours, in the shades `mode`
 * picks (by default both, via CSS `light-dark()`, so the page's
 * `color-scheme` decides); with `color` it is drawn in that one colour.
 */
export function resolveIcon(icon: IconData, options: IconOptions = {}): ResolvedIcon {
  const size = options.size ?? DEFAULT_SIZE;
  const mono = options.color !== undefined && options.color !== null && options.color !== '';
  const mode = options.mode ?? 'auto';
  const palette = icon.palette.map((light, i) => {
    const dark = icon.dark?.[i] ?? light;
    if (mode === 'light' || dark === light) return light;
    return mode === 'dark' ? dark : `light-dark(${light}, ${dark})`;
  });
  const main = mono ? (options.color as string) : (palette[0] ?? 'currentColor');
  const rawStroke = Number(options.strokeWidth ?? DEFAULT_STROKE_WIDTH);
  const strokeWidth = options.absoluteStrokeWidth ? (rawStroke * 24) / Number(size) : rawStroke;
  const pick = (index: number | undefined, fallback: number) => palette[index ?? fallback] ?? main;

  const stroke = icon.stroke.map(([tag, attrs, index]: IconElement): ResolvedElement => {
    const own = mono ? main : pick(index, 0);
    const solid = attrs.fill === 'currentColor';
    if (own === main && !(solid && main !== 'currentColor')) return [tag, attrs];
    const out: Record<string, string> = { ...attrs };
    if (own !== main) out.stroke = own;
    if (solid) out.fill = own;
    return [tag, out];
  });

  // Only custom overrides have a fill layer; one colour mode tints it.
  let fillGroup: ResolvedIcon['fillGroup'] = null;
  let fill: readonly ResolvedElement[] = [];
  if (icon.fill.length) {
    if (mono) {
      fillGroup = { fill: main, stroke: 'none', opacity: DEFAULT_FILL_OPACITY };
      fill = icon.fill.map(([tag, attrs]) => [tag, attrs]);
    } else {
      fillGroup = { stroke: 'none' };
      fill = icon.fill.map(([tag, attrs, index]) => [tag, { ...attrs, fill: pick(index, 1) }]);
    }
  }

  return {
    svg: {
      xmlns: 'http://www.w3.org/2000/svg',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: main,
      'stroke-width': strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: `${CLASS_PREFIX} ${CLASS_PREFIX}-${icon.name}`,
    },
    fillGroup,
    fill,
    stroke,
  };
}
