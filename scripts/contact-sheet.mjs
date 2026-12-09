#!/usr/bin/env node
// Render a PNG contact sheet of icons for visual review.
//
//   node scripts/contact-sheet.mjs <out.png> [--bg #fff] [--every 20] [--offset 0] [--only a,b,c]
// (--color only affects monochrome/currentColor files)

import { readFileSync, readdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    bg: { type: 'string', default: '#ffffff' },
    color: { type: 'string', default: '#8a8a8a' },
    every: { type: 'string', default: '1' },
    offset: { type: 'string', default: '0' },
    only: { type: 'string' },
    limit: { type: 'string', default: '120' },
  },
});
const out = positionals[0];
if (!out) {
  console.error('Usage: node scripts/contact-sheet.mjs <out.png> [options]');
  process.exit(1);
}

const dir = new URL('../icons/', import.meta.url);
const every = Number(values.every);
const offset = Number(values.offset);
let names = readdirSync(dir)
  .filter((f) => f.endsWith('.svg'))
  .map((f) => f.slice(0, -4))
  .sort();
names = values.only
  ? values.only.split(',')
  : names.filter((_, i) => i % every === offset % every);
names = names.slice(0, Number(values.limit));

const cols = 12;
const cell = 64;
const size = 40;
const color = values.color;
const parts = names.map((name, i) => {
  const x = (i % cols) * cell + (cell - size) / 2;
  const y = Math.floor(i / cols) * cell + (cell - size) / 2;
  // Embed the icon as-is (its root carries the main colour); only place it.
  return readFileSync(new URL(`${name}.svg`, dir), 'utf8')
    .replace(/\swidth="[^"]*"/, '')
    .replace(/\sheight="[^"]*"/, '')
    .replace('<svg', `<svg x="${x}" y="${y}" width="${size}" height="${size}"`)
    .replaceAll('currentColor', color);
});
const rows = Math.ceil(names.length / cols);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell}" height="${rows * cell}"><rect width="100%" height="100%" fill="${values.bg}"/>${parts.join('')}</svg>`;
await sharp(Buffer.from(svg)).png().toFile(out);
console.log(names.join(' '));
