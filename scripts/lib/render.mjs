// Render a signature icon to a standalone SVG string.
//
// Default: character colours (each element carries its own colour).
// With `color`: monochrome - strokes in `color`, fills in `fillColor ?? color`
// at `fillOpacity`.
import { attrsToString } from './svg.mjs';
import { darkOf } from './colors.mjs';

/** The icon's subject colour (falls back to the most used stroke colour). */
export function mainColor(icon) {
  if (icon.main && icon.stroke.some(([, , c]) => c === icon.main)) return icon.main;
  const counts = new Map();
  for (const [, , c] of icon.stroke) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#A4A4A4';
}

/**
 * @param {import('./source.mjs').ColoredIcon} icon
 * @param {{ size?: number, strokeWidth?: number, color?: string, fillColor?: string, fillOpacity?: number, className?: string, pretty?: boolean }} [opts]
 */
/** The icon recoloured with each colour's dark-mode shade. */
export function toDark(icon) {
  return {
    ...icon,
    main: icon.main && darkOf(icon.main),
    stroke: icon.stroke.map(([t, a, c]) => [t, a, darkOf(c)]),
    fill: icon.fill.map(([t, a, c]) => [t, a, darkOf(c)]),
  };
}

export function renderSvg(icon, opts = {}) {
  const { size = 24, strokeWidth = 1.25, color, fillColor, className, pretty = true } = opts;
  const mono = color !== undefined;
  const fillOpacity = opts.fillOpacity ?? (mono ? 0.46 : 1);
  const nl = pretty ? '\n' : '';
  const pad = (n) => (pretty ? '  '.repeat(n) : '');
  const main = mono ? color : mainColor(icon);

  const rootAttrs = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: main,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    class: className,
  };

  const lines = [`<svg${attrsToString(rootAttrs)}>`];
  if (icon.fill.length && fillOpacity > 0) {
    const group = mono
      ? { fill: fillColor ?? color, stroke: 'none', opacity: fillOpacity }
      : { stroke: 'none', ...(fillOpacity !== 1 ? { opacity: fillOpacity } : {}) };
    lines.push(`${pad(1)}<g${attrsToString(group)}>`);
    for (const [tag, attrs, c] of icon.fill) {
      lines.push(`${pad(2)}<${tag}${attrsToString(mono ? attrs : { ...attrs, fill: c })} />`);
    }
    lines.push(`${pad(1)}</g>`);
  }
  for (const [tag, attrs, c] of icon.stroke) {
    const own = mono ? color : c;
    const out = { ...attrs };
    if (!mono && c !== main) out.stroke = c;
    if (out.fill === 'currentColor') out.fill = own;
    lines.push(`${pad(1)}<${tag}${attrsToString(out)} />`);
  }
  lines.push('</svg>');
  return lines.join(nl) + (pretty ? '\n' : '');
}
