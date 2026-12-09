// Core package checks: data integrity across the whole set + renderers.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ChefHat, Snowflake, Apple, AlarmClockCheck, UserRoundMinus, Brain, Leaf, Coffee, toSvg, resolveIcon, icons, DEFAULT_STROKE_WIDTH } from 'floo-icons';

const meta = JSON.parse(readFileSync(new URL('../meta.json', import.meta.url), 'utf8'));
const unique = new Set(Object.values(icons));

// Every icon in meta is exported, has line work, and only drawable tags.
const drawable = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
assert.equal(unique.size, meta.count, 'one export per icon (aliases point at the same object)');
for (const icon of unique) {
  assert.ok(meta.icons[icon.name], `${icon.name} in meta`);
  assert.ok(icon.stroke.length > 0, `${icon.name} has strokes`);
  assert.equal(icon.fill.length, 0, `${icon.name}: strokes only, no fill`);
  assert.ok(icon.palette.length >= 1 && icon.palette.every((c) => /^#[0-9A-F]{6}$/.test(c)), `${icon.name} palette`);
  for (const [tag, , c] of [...icon.fill, ...icon.stroke]) {
    assert.ok(drawable.has(tag), `${icon.name}: <${tag}>`);
    assert.ok(c === undefined || icon.palette[c], `${icon.name}: colour index ${c}`);
  }
  assert.equal(icon.dark.length, icon.palette.length, `${icon.name}: dark palette`);
  assert.ok(icon.dark.every((c) => /^#[0-9A-F]{6}$/.test(c)), `${icon.name}: dark palette hex`);
  assert.equal(meta.icons[icon.name].color, icon.palette[0], `${icon.name}: meta colour`);
}

// The packaged data renders exactly the colours of the shipped SVG files:
// light shades in svg/, dark shades in svg/dark/.
const colours = (svg) => [...svg.matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase()).sort();
for (const icon of unique) {
  for (const [mode, dir] of [['light', ''], ['dark', 'dark/']]) {
    const file = readFileSync(new URL(`../svg/${dir}${icon.name}.svg`, import.meta.url), 'utf8');
    assert.deepEqual(colours(toSvg(icon, { mode })), colours(file), `${icon.name}: colours match svg/${dir}${icon.name}.svg`);
  }
}

// Raw SVG files ship for every icon, in both shades.
const svgs = readdirSync(new URL('../svg/', import.meta.url)).filter((f) => f.endsWith('.svg'));
assert.equal(svgs.length, meta.count);
assert.equal(readdirSync(new URL('../svg/dark/', import.meta.url)).filter((f) => f.endsWith('.svg')).length, meta.count);

// The two reference designs.
assert.equal(ChefHat.stroke.length, 4);
assert.equal(Snowflake.fill.length, 0);
assert.equal(DEFAULT_STROKE_WIDTH, 1.25);

// Character colours. The references are the dark shades.
assert.equal(ChefHat.dark[0], '#A4A4A4', 'chef hat reference colour');
assert.equal(Snowflake.dark[0], '#82CBDF', 'snowflake reference colour');
assert.equal(ChefHat.palette[0], '#7B7B7B', 'chef hat light shade');
assert.equal(Leaf.palette[0], '#3C8A4C', 'leaf is green');
assert.equal(Coffee.palette[0], '#A37039', 'coffee is light brown');
assert.equal(Brain.palette[0], '#D84A20', 'brain is peach');
const apple = toSvg(Apple, { mode: 'light' });
assert.match(apple, /stroke="#E83336"/, 'apple is red');
assert.match(apple, /stroke="#A37039"/, 'apple stem is brown');
assert.match(toSvg(Apple, { mode: 'dark' }), /stroke="#E76F71"[^]*stroke="#BD8D5A"/, 'dark shades');
assert.doesNotMatch(apple, /<g|fill="#/, 'no fill layer');
// Status marks colour the whole icon: one colour, no clashing parts.
const single = (icon) => icon.stroke.every(([, , c]) => c === undefined) && icon.fill.every(([, , c]) => c === undefined);
assert.ok(single(AlarmClockCheck) && AlarmClockCheck.palette[0] === '#3C8A4C', 'alarm-clock-check is all green');
assert.ok(single(UserRoundMinus) && UserRoundMinus.palette[0] === '#E83336', 'user-round-minus is all red');

// Default mode follows the page: every colour is a CSS light-dark() pair.
const auto = toSvg(Apple);
assert.match(auto, /<svg[^>]*stroke="light-dark\(#E83336, #E76F71\)"/, 'auto: root colour pair');
assert.match(auto, /stroke="light-dark\(#A37039, #BD8D5A\)"/, 'auto: stem colour pair');
assert.doesNotMatch(toSvg(Apple, { mode: 'light' }), /light-dark/);
// Data without a dark palette still renders (custom icons).
assert.match(toSvg({ ...Leaf, dark: undefined }), /stroke="#3C8A4C"/);
const multicolour = [...unique].filter((i) => !single(i)).map((i) => i.name);
assert.ok(multicolour.length < 60, `only hand-coloured icons have several colours (${multicolour.length})`);

// One colour: `color` overrides every element.
const mono = toSvg(Apple, { color: 'currentColor' });
assert.doesNotMatch(mono, /#[0-9A-F]{6}/i, 'no hard-coded colours with color');
assert.match(mono, /stroke="currentColor"/);

// Rendering options.
const svg = toSvg(ChefHat, { size: 40, color: '#a4a4a4', className: 'x', attributes: { 'aria-label': 'Chef' } });
assert.match(svg, /width="40"/);
assert.match(svg, /class="floo floo-chef-hat x"/);
assert.doesNotMatch(svg, /aria-hidden/);
assert.match(svg, /stroke="#a4a4a4"/);
assert.equal(resolveIcon(ChefHat).fillGroup, null, 'no fill layer');
assert.equal(resolveIcon(ChefHat, { size: 48, absoluteStrokeWidth: true }).svg['stroke-width'], 0.625);

// Solid dots follow the colour prop.
const solid = [...unique].find((i) => i.stroke.some(([, a]) => a.fill === 'currentColor'));
assert.ok(resolveIcon(solid, { color: 'red' }).stroke.some(([, a]) => a.fill === 'red'), 'solid elements recoloured');

console.log(`✓ core: ${unique.size} icons, ${Object.keys(icons).length - unique.size} aliases - all assertions passed`);
