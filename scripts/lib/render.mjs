// Render a signature icon to a standalone SVG string.
import { attrsToString } from './svg.mjs';

/**
 * @param {import('./transform.mjs').SignatureIcon} icon
 * @param {{ size?: number, strokeWidth?: number, fillOpacity?: number, color?: string, fillColor?: string, className?: string, pretty?: boolean }} [opts]
 */
export function renderSvg(icon, opts = {}) {
  const {
    size = 24,
    strokeWidth = 1.25,
    fillOpacity = 0.46,
    color = 'currentColor',
    fillColor,
    className,
    pretty = true,
  } = opts;
  const nl = pretty ? '\n' : '';
  const pad = (n) => (pretty ? '  '.repeat(n) : '');

  const rootAttrs = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    class: className,
  };

  const lines = [`<svg${attrsToString(rootAttrs)}>`];
  if (icon.fill.length && fillOpacity > 0) {
    lines.push(`${pad(1)}<g${attrsToString({ fill: fillColor ?? color, stroke: 'none', opacity: fillOpacity })}>`);
    for (const [tag, attrs] of icon.fill) lines.push(`${pad(2)}<${tag}${attrsToString(attrs)} />`);
    lines.push(`${pad(1)}</g>`);
  }
  for (const [tag, attrs] of icon.stroke) lines.push(`${pad(1)}<${tag}${attrsToString(attrs)} />`);
  lines.push('</svg>');
  return lines.join(nl) + (pretty ? '\n' : '');
}
