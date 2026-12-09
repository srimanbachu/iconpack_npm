import assert from 'node:assert/strict';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { ChefHat, ChefHatIcon, Snowflake, Icon, AlarmCheck, AlarmClockCheck } from 'floo-icons-vue';
import { ChefHat as chefData } from 'floo-icons';

const html = async (render) => (await renderToString(createSSRApp({ render }))).replace(/<!--[\s\S]*?-->/g, '');

const chef = await html(() => h(ChefHat, { size: 32, color: '#a4a4a4', class: 'extra', style: 'margin:0' }));
assert.match(chef, /width="32"/);
assert.match(chef, /class="floo floo-chef-hat extra"/);
assert.match(chef, /style="margin:0;"/);
assert.match(chef, /aria-hidden="true"/);
assert.match(chef, /<svg[^>]*stroke="#a4a4a4"/);
assert.doesNotMatch(chef, /<g/, 'no fill layer');
assert.equal((chef.match(/<path /g) ?? []).length, 4);

assert.doesNotMatch(await html(() => h(ChefHat, { 'aria-label': 'Chef' })), /aria-hidden/);
// Default: character colours (a status mark colours the whole icon).
const alarm = await html(() => h(AlarmClockCheck));
assert.match(alarm, /<svg[^>]*stroke="light-dark\(#3C8A4C, #4FA561\)"/);
assert.doesNotMatch(alarm, /stroke="#(?!4FA561)/);
assert.match(await html(() => h(Snowflake, { mode: 'dark' })), /stroke="#82CBDF"/);
assert.match(await html(() => h(Snowflake, { mode: 'light' })), /stroke="#2186A2"/);
assert.match(await html(() => h(ChefHat, { size: 48, absoluteStrokeWidth: true })), /stroke-width="0.625"/);
assert.equal(await html(() => h(Icon, { icon: chefData })), await html(() => h(ChefHat)));

assert.equal(ChefHat, ChefHatIcon);
assert.equal(AlarmCheck, AlarmClockCheck);
assert.equal(ChefHat.name, 'ChefHat');

console.log('✓ vue: all assertions passed');
