// Core package checks: data integrity across the whole set + renderers.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ChefHat, Snowflake, Apple, AlarmClockCheck, Leaf, Coffee, toSvg, resolveIcon, icons, DEFAULT_STROKE_WIDTH } from 'my-icons';

const meta = JSON.parse(readFileSync(new URL('../meta.json', import.meta.url), 'utf8'));
const unique = new Set(Object.values(icons));

// Every icon in meta is exported, has line work, and only drawable tags.
const drawable = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
assert.equal(unique.size, meta.count, 'one export per icon (aliases point at the same object)');
for (const icon of unique) {
  assert.ok(meta.icons[icon.name], `${icon.name} in meta`);
  assert.ok(icon.stroke.length > 0, `${icon.name} has strokes`);
  assert.ok(icon.palette.length >= 2 && icon.palette.every((c) => /^#[0-9A-F]{6}$/.test(c)), `${icon.name} palette`);
  for (const [tag, , c] of [...icon.fill, ...icon.stroke]) {
    assert.ok(drawable.has(tag), `${icon.name}: <${tag}>`);
    assert.ok(c === undefined || icon.palette[c], `${icon.name}: colour index ${c}`);
  }
  assert.equal(meta.icons[icon.name].color, icon.palette[0], `${icon.name}: meta colour`);
}

// The packaged data renders exactly the colours of the committed SVG files.
const colours = (svg) => [...svg.matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase()).sort();
for (const icon of unique) {
  const file = readFileSync(new URL(`../svg/${icon.name}.svg`, import.meta.url), 'utf8');
  assert.deepEqual(colours(toSvg(icon)), colours(file), `${icon.name}: colours match svg/${icon.name}.svg`);
}

// Raw SVG files ship for every icon.
const svgs = readdirSync(new URL('../svg/', import.meta.url));
assert.equal(svgs.length, meta.count);

// The two reference designs.
assert.equal(ChefHat.fill.length, 1);
assert.equal(ChefHat.stroke.length, 4);
assert.equal(Snowflake.fill.length, 0);
assert.equal(DEFAULT_STROKE_WIDTH, 1.25);

// Character colours (default).
assert.deepEqual(ChefHat.palette.slice(0, 2), ['#A4A4A4', '#D5D5D5'], 'chef hat reference colours');
assert.equal(Snowflake.palette[0], '#82CBDF', 'snowflake reference colour');
assert.equal(Leaf.palette[0], '#7CC08A', 'leaf is green');
assert.equal(Coffee.palette[0], '#C49A6C', 'coffee is light brown');
const apple = toSvg(Apple);
assert.match(apple, /stroke="#E8787A"/, 'apple is red');
assert.match(apple, /stroke="#C49A6C"/, 'apple stem is brown');
assert.match(apple, /<g stroke="none"><path [^>]*fill="#F4C1C2"/, 'apple body fill');
const alarm = resolveIcon(AlarmClockCheck);
assert.equal(alarm.svg.stroke, '#E8787A', 'alarm is red');
assert.ok(alarm.stroke.some(([, a]) => a.stroke === '#7CC08A'), 'check badge is green');

// One colour: `color` overrides every element.
const mono = toSvg(Apple, { color: 'currentColor' });
assert.doesNotMatch(mono, /#[0-9A-F]{6}/i, 'no hard-coded colours with color');
assert.match(mono, /<g fill="currentColor" stroke="none" opacity="0.46">/);

// Rendering options.
const svg = toSvg(ChefHat, { size: 40, color: '#a4a4a4', className: 'x', attributes: { 'aria-label': 'Chef' } });
assert.match(svg, /width="40"/);
assert.match(svg, /class="mi mi-chef-hat x"/);
assert.doesNotMatch(svg, /aria-hidden/);
assert.match(svg, /<g fill="#a4a4a4" stroke="none" opacity="0.46">/);
assert.equal(resolveIcon(ChefHat, { fillOpacity: 0 }).fillGroup, null);
assert.equal(resolveIcon(ChefHat, { size: 48, absoluteStrokeWidth: true }).svg['stroke-width'], 0.625);
assert.equal(resolveIcon(ChefHat, { fillColor: '#d5d5d5' }).fillGroup.fill, '#d5d5d5');
assert.equal(resolveIcon(ChefHat).fillGroup.opacity, undefined, 'colour mode fills are opaque tints');
assert.equal(resolveIcon(ChefHat, { fillOpacity: 0.5 }).fillGroup.opacity, 0.5);

// Solid dots follow the colour prop.
const solid = [...unique].find((i) => i.stroke.some(([, a]) => a.fill === 'currentColor'));
assert.ok(resolveIcon(solid, { color: 'red' }).stroke.some(([, a]) => a.fill === 'red'), 'solid elements recoloured');

console.log(`✓ core: ${unique.size} icons, ${Object.keys(icons).length - unique.size} aliases - all assertions passed`);
