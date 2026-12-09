import { resolveIcon } from './resolve.js';
import type { IconData, IconOptions } from './types.js';

const escape = (value: unknown) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const attrs = (record: Readonly<Record<string, unknown>>) =>
  Object.entries(record)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => ` ${k}="${escape(v)}"`)
    .join('');

const element = ([tag, a]: readonly [string, Readonly<Record<string, string>>]) => `<${tag}${attrs(a)}/>`;

export interface ToSvgOptions extends IconOptions {
  /** Extra attributes for the root <svg> (e.g. `{ 'aria-label': 'Close' }`). */
  attributes?: Record<string, string | number>;
  /** Extra CSS classes. */
  className?: string;
}

/**
 * Render an icon to an SVG string - for HTML templates, email, server
 * rendering or writing .svg files.
 *
 * @example toSvg(ChefHat, { size: 32 })            // character colours
 * @example toSvg(ChefHat, { color: "currentColor" }) // one colour
 */
export function toSvg(icon: IconData, options: ToSvgOptions = {}): string {
  const r = resolveIcon(icon, options);
  const root: Record<string, unknown> = { ...r.svg, ...options.attributes };
  if (options.className) root.class = `${r.svg.class} ${options.className}`;
  if (!options.attributes || !('aria-label' in options.attributes)) root['aria-hidden'] = 'true';
  const fill = r.fillGroup ? `<g${attrs(r.fillGroup)}>${r.fill.map(element).join('')}</g>` : '';
  return `<svg${attrs(root)}>${fill}${r.stroke.map(element).join('')}</svg>`;
}
