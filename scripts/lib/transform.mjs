// The signature transform.
//
// Derived from the two hand-made references in /references:
//   * strokes are thinner: 1.25 on the 24px grid (Lucide uses 2)
//   * every *closed* shape also gets a soft duotone fill, drawn underneath
//     the strokes in the same colour at ~46% opacity
//   * open shapes (lines, arcs, chevrons...) stay pure line work
//
// The fill layer is emitted as a group so overlapping closed shapes are
// composited once - a lens inside a camera body does not get darker.

import svgpath from 'svgpath';
import { num } from './svg.mjs';

/** @typedef {[tag: string, attrs: Record<string, string>]} IconElement */
/** @typedef {{ fill: IconElement[], stroke: IconElement[], fillSource?: number[] }} SignatureIcon */

const EPSILON = 0.02;
// A closed sub-path smaller than this (in both directions) is a "dot" and
// gains nothing from a fill.
const MIN_FILL_EXTENT = 0.75;

const GEOMETRY_ATTRS = {
  path: ['d'],
  circle: ['cx', 'cy', 'r'],
  ellipse: ['cx', 'cy', 'rx', 'ry'],
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
  polygon: ['points'],
  polyline: ['points'],
};

function pick(attrs, keys) {
  const out = {};
  for (const k of keys) if (attrs[k] !== undefined) out[k] = attrs[k];
  return out;
}

function parsePoints(points) {
  const nums = points.trim().split(/[\s,]+/).map(Number);
  const out = [];
  for (let i = 0; i + 1 < nums.length; i += 2) out.push([nums[i], nums[i + 1]]);
  return out;
}

const same = (a, b) => Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON;

/**
 * Split path data into absolute sub-paths and report which are closed.
 * @param {string} d
 * @returns {{ d: string, closed: boolean }[]}
 */
export function analysePath(d) {
  /** @type {{ segs: any[], start: number[], end: number[], closed: boolean, minX: number, maxX: number, minY: number, maxY: number }[]} */
  const subpaths = [];
  let current = null;

  svgpath(d)
    .abs()
    .unshort()
    .iterate((seg, _index, x, y) => {
      const cmd = seg[0];
      if (cmd === 'M') {
        current = {
          segs: [],
          start: [seg[1], seg[2]],
          end: [seg[1], seg[2]],
          closed: false,
          minX: seg[1], maxX: seg[1], minY: seg[2], maxY: seg[2],
        };
        subpaths.push(current);
      }
      if (!current) return;
      current.segs.push(seg.slice());
      if (cmd === 'Z') {
        current.closed = true;
        current.end = current.start.slice();
        return;
      }
      // Track end point and a rough bounding box (control points included,
      // which is plenty to tell a dot from a shape).
      let end;
      if (cmd === 'H') end = [seg[1], y];
      else if (cmd === 'V') end = [x, seg[1]];
      else end = [seg[seg.length - 2], seg[seg.length - 1]];
      const coords = cmd === 'A' ? [end] : cmd === 'H' || cmd === 'V' ? [end] : [];
      if (!coords.length) for (let i = 1; i + 1 < seg.length; i += 2) coords.push([seg[i], seg[i + 1]]);
      if (cmd === 'A') {
        // include the arc radius so half-circles register their bulge
        const r = Math.max(seg[1], seg[2]);
        coords.push([x - r, y - r], [x + r, y + r]);
      }
      for (const [px, py] of coords) {
        current.minX = Math.min(current.minX, px);
        current.maxX = Math.max(current.maxX, px);
        current.minY = Math.min(current.minY, py);
        current.maxY = Math.max(current.maxY, py);
      }
      current.end = end;
    });

  return subpaths.map((sp) => {
    const bigEnough = sp.maxX - sp.minX >= MIN_FILL_EXTENT && sp.maxY - sp.minY >= MIN_FILL_EXTENT;
    const closed = (sp.closed || (sp.segs.length > 2 && same(sp.start, sp.end))) && bigEnough;
    const data = sp.segs
      .map((s) => s[0] + s.slice(1).map(num).join(' '))
      .join('');
    return { d: data, closed };
  });
}

/**
 * Return the geometry that should be filled for a single element, or [].
 * @param {IconElement} element
 * @returns {IconElement[]}
 */
export function fillShapesFor([tag, attrs]) {
  // Elements that are already solid (Lucide uses fill="currentColor" for a
  // handful of dots and heads) are left as they are.
  if (attrs.fill && attrs.fill !== 'none') return [];

  switch (tag) {
    case 'circle':
      return Number(attrs.r) * 2 >= MIN_FILL_EXTENT ? [[tag, pick(attrs, GEOMETRY_ATTRS.circle)]] : [];
    case 'ellipse':
    case 'rect':
    case 'polygon':
      return [[tag, pick(attrs, GEOMETRY_ATTRS[tag])]];
    case 'polyline': {
      const pts = parsePoints(attrs.points);
      return pts.length > 2 && same(pts[0], pts[pts.length - 1])
        ? [['polygon', { points: attrs.points }]]
        : [];
    }
    case 'path': {
      const parts = analysePath(attrs.d);
      const closed = parts.filter((p) => p.closed);
      if (!closed.length) return [];
      // Keep the authored (compact, relative) data when the whole path is
      // a single closed outline.
      if (parts.length === 1) return [['path', { d: attrs.d }]];
      return closed.map((p) => ['path', { d: p.d }]);
    }
    default:
      return [];
  }
}

/**
 * Apply the signature to a Lucide icon node.
 * @param {IconElement[]} elements
 * @returns {SignatureIcon}
 */
export function toSignature(elements) {
  const stroke = elements.map(([tag, attrs]) => [tag, { ...attrs }]);
  const fill = [];
  const fillSource = []; // index of the stroke element each fill shape came from
  elements.forEach((el, i) =>
    fillShapesFor(el).forEach((shape) => {
      fill.push(shape);
      fillSource.push(i);
    }),
  );
  return { fill, stroke, fillSource };
}
