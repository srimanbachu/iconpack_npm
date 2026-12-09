# Floo Icons

2,181 line icons in colours that suit what they depict, for React, Vue, Svelte, Angular and plain SVG, plus a Next.js site to
browse and copy them.

## The signature

Every icon follows the rules taken from the hand-made references in
[`references/`](references):

| | Signature |
| --- | --- |
| Stroke | **1.25** on a 24px grid, round caps and joins |
| Fill | none: the coloured stroke carries the icon |
| Colour | **character colours**: a cup is light brown, a leaf green, an alarm red |

Every tone has two shades: a deep one for light backgrounds (>= 4.2:1 on
white) and a soft, bright one for dark backgrounds (>= 6.8:1 on black, where
the references live: chef hat `#A4A4A4`, snowflake `#82CBDF`). Icons draw
both as CSS `light-dark()`, so a single icon switches with the page's
`color-scheme`; `mode="light"` / `mode="dark"` pin one. The core package
ships `svg/` (light) and `svg/dark/`.

### Character colours

[`scripts/lib/colors.mjs`](scripts/lib/colors.mjs) gives each icon one colour
from a soft palette of 15 tones, chosen in this order:

1. explicit picks from a review of every icon name (the references: chef hat
   stone `#A4A4A4`, snowflake ice `#82CBDF`; `wine` red, `brain` peach ...);
2. hand-coloured multi-part icons: an apple has a red body and a brown stem, a tree
   a green crown and a brown trunk, `eclipse` an amber sun with an indigo moon edge;
3. a status mark colours the whole icon: `-check`/`-plus` green, `-x`/`-minus` red,
   alert amber (`user-round-minus` is all red, `bookmark-check` all green);
4. families that should look alike: arrows and text are neutral, layout and shapes
   violet, media controls pink, charts teal;
5. the subject word: `coffee`, `cup` → light brown; `leaf` → green; `alarm` → red;
6. the icon it extends, then its category, then neutral stone.

Pass `color` to any component for a one-colour icon (`color="currentColor"`
follows the text colour).

`npm run test:references` rasterises both Figma references (body fill
removed) next to the generated icons and fails if stroke geometry, weight or
colour drift apart.

## Repository layout

```
brand.config.json   package names, CSS prefix, Angular selector, defaults
references/         the Figma exports that define the style
icons/              the signature set - one standalone .svg per icon + meta.json (source of truth)
overrides/          hand-tuned icons that replace the generated version
scripts/            sync, codegen, Figma import, tests, release
packages/
  icons/            floo-icons          core data, toSvg, createElement, raw .svg files
  react/            floo-icons-react
  vue/              floo-icons-vue
  svelte/           floo-icons-svelte
  angular/          floo-icons-angular  (built with ng-packagr; publish from dist/)
apps/web/           Next.js site
```

## Commands

```sh
npm install
npm run dev               # site at http://localhost:3000 (builds packages on first run)
npm run build:packages    # generate + build all five packages
npm test                  # reference check + tests for every package
npm run build             # packages + production site build
```

### Editing icons

```sh
# 1. Draw in Figma on a 40x40 frame with coloured strokes (a solid fill, if
#    any, becomes an optional body layer for that one icon)
# 2. Export the frame as SVG, then:
npm run import-figma -- ~/Downloads/export.svg icon-name
npm run icons:sync        # rewrite icons/ from the source set + overrides
npm run build:packages
```

`node scripts/contact-sheet.mjs out.png --only chef-hat,heart` renders a PNG
sheet for quick visual review.

### Upgrading the source set

Bump the pinned source icon package in the root `package.json`, then
`npm run icons:sync`. New, renamed and removed icons flow through to every
package.

## Publishing

The packages are on npm as `floo-icons`, `floo-icons-react`, `floo-icons-vue`,
`floo-icons-svelte` and `floo-icons-angular`. They share one version, set in
`brand.config.json`, and are released together. npm never accepts the same
version twice, so every release needs a new one:

```sh
npm run version:bump -- patch      # or minor / major / 1.2.3
# add an entry to CHANGELOG.md
npm run build:packages && npm test
npm run release                    # dry run: nothing is uploaded
npm run release -- --publish --otp=123456
```

The release script refuses stale builds and versions that are already out,
and skips any package already published at this version, so if the
one-time password expires halfway, rerun the last line with a fresh code.

## Credits

Made by **Sriman**. Source code: [`srimanbachu/iconpack_npm`](https://github.com/srimanbachu/iconpack_npm)
on GitHub.

ISC licensed. See [`LICENSE`](LICENSE).
