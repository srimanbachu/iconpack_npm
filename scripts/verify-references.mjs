#!/usr/bin/env node
// Golden test: the automatic signature transform must reproduce the
// hand-made Figma references pixel-for-pixel (within anti-aliasing noise).
//
//   node scripts/verify-references.mjs
//
// Each reference is rasterised next to our generated icon, rendered with the
// same colours, both are cropped to their ink bounds (the Figma exports are
// cropped/offset differently) and compared.

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parseSvg } from './lib/svg.mjs';
import { renderSvg } from './lib/render.mjs';
import { loadSignatureIcon } from './lib/source.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const refDir = join(root, 'references');
const SCALE = 8;

function withSize(svg, w, h) {
  return svg.replace(/<svg([^>]*?)\swidth="[^"]*"([^>]*?)\sheight="[^"]*"/, `<svg$1 width="${w}"$2 height="${h}"`);
}

async function rasterInk(svg) {
  const { data, info } = await sharp(Buffer.from(svg))
    .flatten({ background: '#ffffff' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      if (255 * 3 - (data[i] + data[i + 1] + data[i + 2]) > 24) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  return { data, width, channels, box: { minX, minY, w: maxX - minX + 1, h: maxY - minY + 1 } };
}

function compare(a, b) {
  const w = Math.min(a.box.w, b.box.w);
  const h = Math.min(a.box.h, b.box.h);
  let total = 0, bad = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ia = ((a.box.minY + y) * a.width + a.box.minX + x) * a.channels;
      const ib = ((b.box.minY + y) * b.width + b.box.minX + x) * b.channels;
      let d = 0;
      for (let c = 0; c < 3; c++) d += Math.abs(a.data[ia + c] - b.data[ib + c]);
      d /= 3;
      total += d;
      if (d > 16) bad++;
    }
  return { meanDiff: total / (w * h), badRatio: bad / (w * h), sizeDelta: [a.box.w - b.box.w, a.box.h - b.box.h] };
}

let failed = 0;
for (const file of readdirSync(refDir).filter((f) => f.endsWith('.figma.svg'))) {
  const name = file.replace('.figma.svg', '');
  const refSource = readFileSync(join(refDir, file), 'utf8');
  const ref = parseSvg(refSource);
  const [, , vw, vh] = ref.attrs.viewBox.split(/\s+/).map(Number);

  // Pull the colours straight out of the reference.
  const strokes = [...refSource.matchAll(/stroke="(#[0-9a-fA-F]{3,8})"/g)].map((m) => m[1]);
  const fills = [...refSource.matchAll(/fill="(#[0-9a-fA-F]{3,8})"/g)].map((m) => m[1]);
  const color = strokes[0] ?? '#000000';
  const fillColor = fills[0];

  const icon = loadSignatureIcon(name);
  const ours = renderSvg(icon, {
    size: 40 * SCALE,
    strokeWidth: 1.25,
    color,
    fillColor: fillColor ?? color,
    fillOpacity: fillColor ? 1 : 0.46,
  });

  const a = await rasterInk(withSize(refSource, vw * SCALE, vh * SCALE));
  const b = await rasterInk(ours);
  const result = compare(a, b);
  const ok = result.meanDiff < 3 && result.badRatio < 0.05 && Math.abs(result.sizeDelta[0]) <= 2 && Math.abs(result.sizeDelta[1]) <= 2;
  if (!ok) failed++;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(12)} mean Δ ${result.meanDiff.toFixed(2)}  ` +
      `mismatched px ${(result.badRatio * 100).toFixed(2)}%  bbox Δ ${result.sizeDelta.join('×')}`,
  );
}
process.exit(failed ? 1 : 0);
