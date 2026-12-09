// Compile the shipped .svelte files with the real Svelte compiler and render
// them on the server, asserting on the markup.
//
//   npm test -w packages/svelte   (after `npm run build`)

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(pkg, 'dist');
const out = join(pkg, 'test/.compiled');
rmSync(out, { recursive: true, force: true });

// Compile a .svelte file (and its relative .svelte imports) to server JS.
const done = new Set();
function build(file) {
  if (done.has(file)) return;
  done.add(file);
  const source = readFileSync(file, 'utf8');
  const { js, warnings } = compile(source, { generate: 'server', filename: file });
  for (const w of warnings) console.warn(`  warn ${relative(pkg, file)}: ${w.message}`);
  const target = join(out, relative(dist, file) + '.js');
  mkdirSync(dirname(target), { recursive: true });
  const code = js.code.replace(/from\s+['"](\.[^'"]+?)(\.svelte)?['"]/g, (_m, spec, isSvelte) => {
    const resolved = join(dirname(file), spec + (isSvelte ?? ''));
    if (isSvelte) {
      build(resolved);
      return `from '${pathToFileURL(join(out, relative(dist, resolved) + '.js'))}'`;
    }
    return `from '${pathToFileURL(resolved)}'`;
  });
  writeFileSync(target, code);
}

const load = async (rel) => {
  build(join(dist, rel));
  return (await import(pathToFileURL(join(out, rel + '.js')))).default;
};

// Svelte adds hydration markers (<!--[-->); they are irrelevant here.
const html = (component, props) => render(component, { props }).body.replace(/<!--[\s\S]*?-->/g, '');

const ChefHat = await load('generated/icons/chef-hat.svelte');
const Snowflake = await load('generated/icons/snowflake.svelte');

const chef = html(ChefHat, { size: 32, color: '#a4a4a4', class: 'extra' });
assert.match(chef, /width="32"/);
assert.match(chef, /stroke="#a4a4a4"/);
assert.match(chef, /class="floo floo-chef-hat extra"/);
assert.doesNotMatch(chef, /<g/, 'no fill layer');
assert.match(chef, /aria-hidden="true"/);
assert.equal((chef.match(/<path /g) ?? []).length, 4, 'chef-hat: 4 stroke paths');

// Default: light and dark shades together; mode pins one.
const plain = html(ChefHat, {});
assert.match(plain, /<svg[^>]*stroke="light-dark\(#7B7B7B, #A4A4A4\)"/);
assert.match(html(ChefHat, { mode: 'dark' }), /<svg[^>]*stroke="#A4A4A4"/);
assert.doesNotMatch(plain, /fill="#/);

const labelled = html(ChefHat, { 'aria-label': 'Chef' });
assert.doesNotMatch(labelled, /aria-hidden/);
assert.match(labelled, /aria-label="Chef"/);

const snow = html(Snowflake, { strokeWidth: 2, mode: 'light' });
assert.match(snow, /stroke="#2186A2"/);
assert.match(snow, /stroke-width="2"/);

const abs = html(ChefHat, { size: 48, absoluteStrokeWidth: true });
assert.match(abs, /stroke-width="0.625"/);

rmSync(out, { recursive: true, force: true });
console.log('✓ svelte: compiled with svelte', (await import('svelte/compiler')).VERSION, '- all assertions passed');
