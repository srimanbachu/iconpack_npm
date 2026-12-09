import { CLASS_PREFIX, DEFAULT_FILL_OPACITY, DEFAULT_SIZE, DEFAULT_STROKE_WIDTH } from './defaults.js';
import type { IconData, IconElement, IconOptions } from './types.js';

export interface ResolvedIcon {
  /** Attributes for the root <svg>. */
  svg: Record<string, string | number>;
  /** Attributes for the fill <g>, or null when the layer is hidden. */
  fillGroup: Record<string, string | number> | null;
  fill: readonly IconElement[];
  stroke: readonly IconElement[];
}

/**
 * Turn options into concrete attributes. Every framework binding renders
 * from this so they all behave identically.
 */
export function resolveIcon(icon: IconData, options: IconOptions = {}): ResolvedIcon {
  const size = options.size ?? DEFAULT_SIZE;
  const color = options.color ?? 'currentColor';
  const rawStroke = Number(options.strokeWidth ?? DEFAULT_STROKE_WIDTH);
  const strokeWidth = options.absoluteStrokeWidth ? (rawStroke * 24) / Number(size) : rawStroke;
  const fillOpacity = Number(options.fillOpacity ?? DEFAULT_FILL_OPACITY);

  return {
    svg: {
      xmlns: 'http://www.w3.org/2000/svg',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: color,
      'stroke-width': strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: `${CLASS_PREFIX} ${CLASS_PREFIX}-${icon.name}`,
    },
    fillGroup:
      icon.fill.length && fillOpacity > 0
        ? { fill: options.fillColor ?? color, stroke: 'none', opacity: fillOpacity }
        : null,
    fill: icon.fill,
    // A few source elements are solid dots (fill="currentColor"); point them
    // at the chosen colour so a `color` prop recolours the whole icon.
    stroke:
      color === 'currentColor'
        ? icon.stroke
        : icon.stroke.map(([tag, attrs]) =>
            attrs.fill === 'currentColor' ? ([tag, { ...attrs, fill: color }] as const) : ([tag, attrs] as const),
          ),
  };
}
