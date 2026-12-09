#!/usr/bin/env node
// Turn a Figma SVG export into a signature override on the 24px grid.
//
//   npm run import-figma -- path/to/export.svg chef-hat [--frame 40]
//
// * Elements with a solid fill become the duotone fill layer.
// * Elements with a stroke become line work (an element can be both).
// * Colours are kept - they become the icon's character colours. Stroke
//   widths are dropped (the signature 1.25 is applied everywhere).
// * Square exports are scaled to 24. Cropped exports (e.g. a 33x34 group)
//   are scaled by 24/--frame (default 40, the size the references use) and
//   centred.
// The result is written to /overrides/<name>.svg and wins over the generated version.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import svgpath from 'svgpath';
import { parseSvg, num } from './lib/svg.mjs';
import { renderSvg } from './lib/render.mjs';
import { OVERRIDES_DIR } from './lib/source.mjs';

const args = process.argv.slice(2);
const frameIdx = args.indexOf('--frame');
const frame = frameIdx >= 0 ? Number(args.splice(frameIdx, 2)[1]) : 40;
const [input, name] = args;
if (!input || !name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  console.error('Usage: npm run import-figma -- <export.svg> <kebab-case-name> [--frame 40]');
  process.exit(1);
}

const root = parseSvg(readFileSync(input, 'utf8'));
const [vx, vy, vw, vh] = (root.attrs.viewBox ?? `0 0 ${root.attrs.width} ${root.attrs.height}`)
  .split(/[\s,]+/)
  .map(Number);
const scale = vw === vh ? 24 / vw : 24 / frame;
const dx = (24 - vw * scale) / 2 - vx * scale;
const dy = (24 - vh * scale) / 2 - vy * scale;

const X = (v) => num(Number(v) * scale + dx);
const Y = (v) => num(Number(v) * scale + dy);
const L = (v) => num(Number(v) * scale);

function geometry(tag, a) {
  switch (tag) {
    case 'path':
      return { d: svgpath(a.d).scale(scale).translate(dx, dy).round(3).toString() };
    case 'circle':
      return { cx: X(a.cx ?? 0), cy: Y(a.cy ?? 0), r: L(a.r) };
    case 'ellipse':
      return { cx: X(a.cx ?? 0), cy: Y(a.cy ?? 0), rx: L(a.rx), ry: L(a.ry) };
    case 'rect': {
      const out = { x: X(a.x ?? 0), y: Y(a.y ?? 0), width: L(a.width), height: L(a.height) };
      if (a.rx) out.rx = L(a.rx);
      if (a.ry) out.ry = L(a.ry);
      return out;
    }
    case 'line':
      return { x1: X(a.x1 ?? 0), y1: Y(a.y1 ?? 0), x2: X(a.x2 ?? 0), y2: Y(a.y2 ?? 0) };
    case 'polyline':
    case 'polygon': {
      const n = a.points.trim().split(/[\s,]+/).map(Number);
      const pts = [];
      for (let i = 0; i + 1 < n.length; i += 2) pts.push(`${X(n[i])} ${Y(n[i + 1])}`);
      return { points: pts.join(' ') };
    }
    default:
      return null;
  }
}

const fill = [];
const stroke = [];
const visit = (nodes, inherited) => {
  for (const node of nodes) {
    const a = { ...inherited, ...node.attrs };
    if (node.tag === 'g') {
      visit(node.children, { fill: a.fill, stroke: a.stroke });
      continue;
    }
    if (node.attrs.transform) {
      console.warn(`! <${node.tag}> has a transform; flatten it in Figma (Outline / Flatten) for exact results`);
    }
    const geo = geometry(node.tag, a);
    if (!geo) continue;
    const hasFill = a.fill && a.fill !== 'none';
    const hasStroke = a.stroke && a.stroke !== 'none';
    const hex = (v, fallback) => (typeof v === 'string' && v.startsWith('#') ? v.toUpperCase() : fallback);
    if (hasFill) fill.push([node.tag, geo, hex(a.fill, '#D5D5D5')]);
    if (hasStroke || !hasFill) stroke.push([node.tag, geo, hex(a.stroke, '#A4A4A4')]);
  }
};
visit(root.children, { fill: root.attrs.fill, stroke: root.attrs.stroke });

mkdirSync(OVERRIDES_DIR, { recursive: true });
const out = join(OVERRIDES_DIR, `${name}.svg`);
writeFileSync(out, renderSvg({ fill, stroke }));
console.log(`✓ ${out}  (${fill.length} filled, ${stroke.length} stroked, scale ${num(scale)})`);
