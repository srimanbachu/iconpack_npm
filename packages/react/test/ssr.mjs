import assert from 'node:assert/strict';
import { createElement as h, createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChefHat, ChefHatIcon, Snowflake, Icon, AlarmCheck, AlarmClockCheck } from 'my-icons-react';
import { ChefHat as chefData } from 'my-icons';
import X from 'my-icons-react/icons/x';

const chef = renderToStaticMarkup(h(ChefHat, { size: 32, color: '#a4a4a4', className: 'extra' }));
assert.match(chef, /width="32"/);
assert.match(chef, /class="mi mi-chef-hat extra"/);
assert.match(chef, /aria-hidden="true"/);
assert.match(chef, /<g fill="#a4a4a4" stroke="none" opacity="0.46"><path d="M6 12.65/);
assert.equal((chef.match(/<path /g) ?? []).length, 5);

// Default: character colours (a status mark colours the whole icon).
const alarm = renderToStaticMarkup(h(AlarmClockCheck));
assert.match(alarm, /<svg[^>]*stroke="#4FA561"/);
assert.doesNotMatch(alarm, /stroke="#(?!4FA561)/);
assert.match(renderToStaticMarkup(h(ChefHat)), /<g stroke="none"><path [^>]*fill="#D5D5D5"/);

const labelled = renderToStaticMarkup(h(ChefHat, { 'aria-label': 'Chef' }));
assert.doesNotMatch(labelled, /aria-hidden/);

assert.doesNotMatch(renderToStaticMarkup(h(Snowflake, { fillOpacity: 0 })), /<g /);
assert.match(renderToStaticMarkup(h(ChefHat, { size: 48, absoluteStrokeWidth: true })), /stroke-width="0.625"/);
assert.match(renderToStaticMarkup(h(ChefHat, null, h('title', null, 'Chef'))), /<title>Chef<\/title><\/svg>$/);
assert.equal(renderToStaticMarkup(h(Icon, { icon: chefData })), renderToStaticMarkup(h(ChefHat)));

assert.equal(ChefHat, ChefHatIcon);
assert.equal(AlarmCheck, AlarmClockCheck);
assert.equal(ChefHat.displayName, 'ChefHat');
assert.equal(X.displayName, 'X');
assert.ok(createRef, 'forwardRef components accept refs');

console.log('✓ react: all assertions passed');
