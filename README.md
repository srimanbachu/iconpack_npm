# My Icons

2,181 line icons with a soft duotone body and colours that suit what they
depict, for React, Vue, Svelte, Angular and plain SVG, plus a Next.js site to
browse and copy them.

## The signature

Every icon is redrawn from [Lucide](https://lucide.dev) with the rules taken
from the hand-made references in [`references/`](references):

| | Lucide | Signature |
| --- | --- | --- |
| Stroke | 2 on a 24px grid | **1.25** on a 24px grid |
| Closed shapes | outline only | **duotone fill**: the stroke colour tinted 54% toward white, drawn beneath the line work |
| Open shapes | lines | lines (unchanged) |
| Colour | `currentColor` | **character colours**: a cup is light brown, a leaf green, an alarm red |

### Character colours

[`scripts/lib/colors.mjs`](scripts/lib/colors.mjs) picks each icon's colours
from a soft palette of 14 tones. It checks, in order:

1. exact picks (the two references: chef hat stone `#A4A4A4`, snowflake ice `#82CBDF`);
2. hand-coloured multi-part icons: an apple has a red body and a brown stem, a tree
   has a green crown and a brown trunk, `cloud-sun` has an amber sun;
3. the subject word: `coffee`, `cup`, `mug` → light brown; `leaf`, `sprout` → green;
   `alarm`, `siren`, `heart` → red; `circle-check` → green for the check;
4. the Lucide category: food → orange, weather → sky, finance → green …;
5. neutral stone.

Badge variants keep the base icon's colour and get a status colour for the badge:
`alarm-clock-check` is a red clock with a green check, `file-x` has a red x.

Pass `color` to any component for a one-colour icon (`color="currentColor"`
follows the text colour, with the fill at 46%).

`npm run test:references` rasterises both Figma references next to the
generated icons and fails if they drift apart.

## Repository layout

```
brand.config.json   package names, CSS prefix, Angular selector, defaults
references/         the Figma exports that define the style
icons/              the signature set - one standalone .svg per icon + meta.json (source of truth)
overrides/          hand-tuned icons that replace the generated version
scripts/            sync, codegen, Figma import, tests, release
packages/
  icons/            my-icons          core data, toSvg, createElement, raw .svg files
  react/            my-icons-react
  vue/              my-icons-vue
  svelte/           my-icons-svelte
  angular/          my-icons-angular  (built with ng-packagr; publish from dist/)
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
# 1. Draw in Figma on a 40x40 frame: solid fill on bodies, stroke on line work
# 2. Export the frame as SVG, then:
npm run import-figma -- ~/Downloads/export.svg icon-name
npm run icons:sync        # rewrite icons/ from Lucide + overrides
npm run build:packages
```

`node scripts/contact-sheet.mjs out.png --only chef-hat,heart` renders a PNG
sheet for quick visual review.

### Upgrading Lucide

Bump `lucide-static` in the root `package.json`, then `npm run icons:sync`.
New, renamed and removed icons flow through to every package.

## Before publishing

1. **Pick a name.** `my-icons` is already taken on npm. Change `name`,
   `displayName`, `classPrefix` and `angularSelector` in `brand.config.json`
   (a scope like `@yourname/icons` works), then run `npm run build:packages`.
   Every package name, import, README and the site follow automatically.
2. Set `repository` and `version` in `brand.config.json`.
3. `npm test`
4. `npm run release` does a **dry run** of all five packages. Nothing is
   uploaded until you run `npm login` and then `npm run release -- --publish`.

## License

ISC. Geometry derived from Lucide (ISC) and, for some icons, Feather (MIT);
see [`LICENSE`](LICENSE).
