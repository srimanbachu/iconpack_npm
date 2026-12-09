// Core package checks: data integrity across the whole set + renderers.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ChefHat, Snowflake, toSvg, resolveIcon, icons, DEFAULT_STROKE_WIDTH } from 'my-icons';

const meta = JSON.parse(readFileSync(new URL('../meta.json', import.meta.url), 'utf8'));
const unique = new Set(Object.values(icons));

// Every icon in meta is exported, has line work, and only drawable tags.
const drawable = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
assert.equal(unique.size, meta.count, 'one export per icon (aliases point at the same object)');
for (const icon of unique) {
  assert.ok(meta.icons[icon.name], `${icon.name} in meta`);
  assert.ok(icon.stroke.length > 0, `${icon.name} has strokes`);
  for (const [tag] of [...icon.fill, ...icon.stroke]) assert.ok(drawable.has(tag), `${icon.name}: <${tag}>`);
}

// Raw SVG files ship for every icon.
const svgs = readdirSync(new URL('../svg/', import.meta.url));
assert.equal(svgs.length, meta.count);

// The two reference designs.
assert.equal(ChefHat.fill.length, 1);
assert.equal(ChefHat.stroke.length, 4);
assert.equal(Snowflake.fill.length, 0);
assert.equal(DEFAULT_STROKE_WIDTH, 1.25);

// Rendering options.
const svg = toSvg(ChefHat, { size: 40, color: '#a4a4a4', className: 'x', attributes: { 'aria-label': 'Chef' } });
assert.match(svg, /width="40"/);
assert.match(svg, /class="mi mi-chef-hat x"/);
assert.doesNotMatch(svg, /aria-hidden/);
assert.match(svg, /<g fill="#a4a4a4" stroke="none" opacity="0.46">/);
assert.equal(resolveIcon(ChefHat, { fillOpacity: 0 }).fillGroup, null);
assert.equal(resolveIcon(ChefHat, { size: 48, absoluteStrokeWidth: true }).svg['stroke-width'], 0.625);
assert.equal(resolveIcon(ChefHat, { fillColor: '#d5d5d5' }).fillGroup.fill, '#d5d5d5');

// Solid dots follow the colour prop.
const solid = [...unique].find((i) => i.stroke.some(([, a]) => a.fill === 'currentColor'));
assert.ok(resolveIcon(solid, { color: 'red' }).stroke.some(([, a]) => a.fill === 'red'), 'solid elements recoloured');

console.log(`✓ core: ${unique.size} icons, ${Object.keys(icons).length - unique.size} aliases - all assertions passed`);
