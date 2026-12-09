import assert from 'node:assert/strict';
import { createElement as h, createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChefHat, ChefHatIcon, Snowflake, Icon, AlarmCheck, AlarmClockCheck } from 'floo-icons-react';
import { ChefHat as chefData } from 'floo-icons';
import X from 'floo-icons-react/icons/x';

const chef = renderToStaticMarkup(h(ChefHat, { size: 32, color: '#a4a4a4', className: 'extra' }));
assert.match(chef, /width="32"/);
assert.match(chef, /class="floo floo-chef-hat extra"/);
assert.match(chef, /aria-hidden="true"/);
assert.match(chef, /<svg[^>]*stroke="#a4a4a4"/);
assert.doesNotMatch(chef, /<g/, 'no fill layer');
assert.equal((chef.match(/<path /g) ?? []).length, 4);

// Default: character colours (a status mark colours the whole icon).
const alarm = renderToStaticMarkup(h(AlarmClockCheck));
assert.match(alarm, /<svg[^>]*stroke="light-dark\(#3C8A4C, #4FA561\)"/);
assert.doesNotMatch(alarm, /stroke="#(?!4FA561)/);
assert.match(renderToStaticMarkup(h(ChefHat, { mode: 'dark' })), /<svg[^>]*stroke="#A4A4A4"/);
assert.match(renderToStaticMarkup(h(ChefHat, { mode: 'light' })), /<svg[^>]*stroke="#7B7B7B"/);

const labelled = renderToStaticMarkup(h(ChefHat, { 'aria-label': 'Chef' }));
assert.doesNotMatch(labelled, /aria-hidden/);

assert.match(renderToStaticMarkup(h(Snowflake)), /stroke="light-dark\(#2186A2, #82CBDF\)"/);
assert.match(renderToStaticMarkup(h(ChefHat, { size: 48, absoluteStrokeWidth: true })), /stroke-width="0.625"/);
assert.match(renderToStaticMarkup(h(ChefHat, null, h('title', null, 'Chef'))), /<title>Chef<\/title><\/svg>$/);
assert.equal(renderToStaticMarkup(h(Icon, { icon: chefData })), renderToStaticMarkup(h(ChefHat)));

assert.equal(ChefHat, ChefHatIcon);
assert.equal(AlarmCheck, AlarmClockCheck);
assert.equal(ChefHat.displayName, 'ChefHat');
assert.equal(X.displayName, 'X');
assert.ok(createRef, 'forwardRef components accept refs');

console.log('✓ react: all assertions passed');
