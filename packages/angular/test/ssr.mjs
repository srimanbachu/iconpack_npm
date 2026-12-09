// Server-render a tiny Angular app that consumes the *built* package
// (dist/, partial-compiled) and assert on the markup.
//
//   npm run build && npm test   (inside packages/angular)

import '@angular/compiler'; // JIT for the test component + partial declarations
import assert from 'node:assert/strict';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { renderApplication, provideServerRendering } from '@angular/platform-server';
import { IconComponent, FlooIcon, ChefHat, Snowflake } from '../dist/fesm2022/floo-icons-angular.mjs';

class App {
  ChefHat = ChefHat;
  Snowflake = Snowflake;
}
Component({
  selector: 'app-root',
  standalone: true,
  imports: [IconComponent],
  template: `
    <floo-icon id="a" [icon]="ChefHat" [size]="32" color="#a4a4a4" />
    <floo-icon id="b" [icon]="Snowflake" strokeWidth="2" />
    <floo-icon id="c" [icon]="ChefHat" label="Chef" [size]="48" absoluteStrokeWidth />
    <floo-icon id="d" [icon]="Snowflake" mode="dark" />
  `,
})(App);

const html = await renderApplication(
  (context) =>
    bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideServerRendering()] }, context),
  { document: '<!doctype html><html><body><app-root></app-root></body></html>', url: '/' },
);

const icon = (id) => html.match(new RegExp(`<floo-icon[^>]*id="${id}"[^>]*>([\\s\\S]*?)</floo-icon>`))?.[1] ?? '';
const a = icon('a');
const b = icon('b');
const c = icon('c');

assert.equal(FlooIcon, IconComponent, 'brand alias');
// Default: both shades, the page's color-scheme picks; mode pins one.
assert.match(b, /<svg[^>]*stroke="light-dark\(#2186A2, #82CBDF\)"/);
assert.match(icon('d'), /<svg[^>]*stroke="#82CBDF"/);
assert.match(a, /<svg[^>]*width="32"/);
assert.match(a, /stroke="#a4a4a4"/);
assert.match(a, /class="floo floo-chef-hat"/);
assert.match(a, /aria-hidden="true"/);
assert.doesNotMatch(a, /<g/, 'no fill layer');
assert.equal((a.match(/<path /g) ?? []).length, 4);
assert.doesNotMatch(b, /<g /);
assert.match(b, /stroke-width="2"/);
assert.match(c, /role="img"/);
assert.match(c, /aria-label="Chef"/);
assert.match(c, /stroke-width="0.625"/);

console.log('✓ angular: server-rendered with the built package - all assertions passed');
