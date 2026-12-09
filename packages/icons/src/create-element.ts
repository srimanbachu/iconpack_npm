import { resolveIcon } from './resolve.js';
import type { IconData, IconElement, IconOptions } from './types.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function build(doc: Document, tag: string, attributes: Readonly<Record<string, unknown>>): SVGElement {
  const el = doc.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attributes)) {
    if (v !== undefined && v !== null && k !== 'xmlns') el.setAttribute(k, String(v));
  }
  return el;
}

/**
 * Create a live <svg> element (vanilla JS, no framework).
 *
 * @example document.body.append(createElement(ChefHat, { size: 32 }))
 */
export function createElement(
  icon: IconData,
  options: IconOptions & { className?: string; doc?: Document } = {},
): SVGSVGElement {
  const doc = options.doc ?? document;
  const r = resolveIcon(icon, options);
  const svg = build(doc, 'svg', r.svg) as SVGSVGElement;
  if (options.className) svg.setAttribute('class', `${r.svg.class} ${options.className}`);
  svg.setAttribute('aria-hidden', 'true');
  if (r.fillGroup) {
    const g = build(doc, 'g', r.fillGroup);
    r.fill.forEach(([tag, a]: IconElement) => g.append(build(doc, tag, a)));
    svg.append(g);
  }
  r.stroke.forEach(([tag, a]: IconElement) => svg.append(build(doc, tag, a)));
  return svg;
}

/**
 * Replace every `<i data-icon="chef-hat">` (or a custom attribute) in the
 * document with the matching icon.
 *
 * @example
 *   import { replaceIcons, icons } from 'my-icons';
 *   replaceIcons(icons);
 */
export function replaceIcons(
  icons: Readonly<Record<string, IconData>>,
  { attribute = 'data-icon', root = document, ...options }: IconOptions & { attribute?: string; root?: ParentNode & Node } = {},
): void {
  const byName = new Map(Object.values(icons).map((icon) => [icon.name, icon]));
  root.querySelectorAll(`[${attribute}]`).forEach((el) => {
    const icon = byName.get(el.getAttribute(attribute) ?? '');
    if (!icon) return;
    const svg = createElement(icon, { ...options, doc: el.ownerDocument });
    const extra = el.getAttribute('class');
    if (extra) svg.setAttribute('class', `${svg.getAttribute('class')} ${extra}`);
    el.replaceWith(svg);
  });
}
