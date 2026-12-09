import Link from 'next/link';
import { Code, CodeTabs } from '@/components/docs/Code';
import { FrameworkName, FrameworkNoteText } from '@/components/docs/framework';
import { Preview, Tip, type Doc } from '@/components/docs/DocPage';
import styles from '@/components/docs/Docs.module.css';
import { brand, Icon, icons, meta, type IconData } from '../generated/packages';
import { FRAMEWORKS, PROPS, USAGE, type Framework } from '../install';
import { exampleCode } from './examples';

const count = meta.count.toLocaleString('en-US');
const aliasCount = Object.keys(icons).length - meta.count;
const p = brand.packages;
const sel = brand.angularSelector;

const perFramework = (f: (fw: (typeof FRAMEWORKS)[number]) => string) =>
  Object.fromEntries(FRAMEWORKS.map((fw) => [fw.id, f(fw)])) as Record<Framework, string>;

const install = perFramework(
  (fw) => `npm install ${fw.pkg}\n# or\npnpm add ${fw.pkg}\nyarn add ${fw.pkg}\nbun add ${fw.pkg}`,
);

const Row = ({ names, size = 32, ...props }: { names: string[]; size?: number; color?: string; strokeWidth?: number; absoluteStrokeWidth?: boolean }) => (
  <>
    {names.map((n) => (
      <Icon key={n} icon={(icons as unknown as Record<string, IconData>)[n]} size={size} {...props} />
    ))}
  </>
);

const ICON_BUTTON: Record<Framework, string> = {
  react: `import { Trash2 } from '${p.react}';

export function DeleteButton() {
  return (
    <button type="button" aria-label="Delete file">
      <Trash2 color="currentColor" />
    </button>
  );
}`,
  vue: `<script setup>
import { Trash2 } from '${p.vue}';
</script>

<template>
  <button type="button" aria-label="Delete file">
    <Trash2 color="currentColor" />
  </button>
</template>`,
  svelte: `<script>
  import { Trash2 } from '${p.svelte}';
</script>

<button type="button" aria-label="Delete file">
  <Trash2 color="currentColor" />
</button>`,
  angular: `import { Component } from '@angular/core';
import { IconComponent, Trash2 } from '${p.angular}';

@Component({
  selector: 'app-delete-button',
  imports: [IconComponent],
  template: \`
    <button type="button" aria-label="Delete file">
      <${sel} [icon]="Trash2" color="currentColor" />
    </button>
  \`,
})
export class DeleteButtonComponent {
  protected readonly Trash2 = Trash2;
}`,
  vanilla: `import { Trash2, createElement } from '${p.core}';

const button = document.createElement('button');
button.type = 'button';
button.setAttribute('aria-label', 'Delete file');
button.append(createElement(Trash2, { color: 'currentColor' }));`,
};

/** Lucide package -> Floo package, per framework. */
const FROM_LUCIDE: Record<Framework, string> = {
  react: `- import { Coffee, Leaf } from 'lucide-react';\n+ import { Coffee, Leaf } from '${p.react}';`,
  vue: `- import { Coffee, Leaf } from 'lucide-vue-next';\n+ import { Coffee, Leaf } from '${p.vue}';`,
  svelte: `- import { Coffee, Leaf } from 'lucide-svelte';\n+ import { Coffee, Leaf } from '${p.svelte}';`,
  angular: `- import { LucideAngularModule, Coffee, Leaf } from 'lucide-angular';\n+ import { IconComponent, Coffee, Leaf } from '${p.angular}';\n\n- <lucide-icon [img]="Coffee" />\n+ <${sel} [icon]="Coffee" />`,
  vanilla: `- import { createIcons, Coffee, Leaf } from 'lucide';\n+ import { replaceIcons, icons } from '${p.core}';\n\n- createIcons({ icons: { Coffee, Leaf } });\n+ replaceIcons(icons); // <i data-icon="coffee"></i>`,
};

const FOOD = ['Coffee', 'Leaf', 'AlarmClock', 'Apple', 'CloudSun', 'Snowflake', 'Heart', 'Flame'];

export const DOCS: Doc[] = [
  {
    slug: '',
    title: 'What is Floo Icons?',
    description: `${count} colourful line icons for React, Vue, Svelte, Angular and plain SVG.`,
    lede: (
      <p>
        {brand.displayName} is a set of {count} line icons in colours that suit what they show, for React, Vue,
        Svelte, Angular and plain SVG. Every icon is a light, rounded 1.25 stroke on a 24px grid, and it switches
        shades with your light or dark theme on its own.
      </p>
    ),
    sections: [
      {
        id: 'available-icons',
        title: 'Available icons',
        body: (
          <>
            <p>
              The set covers every icon in <a href="https://lucide.dev">Lucide</a> {meta.source.lucide}, redrawn in one
              consistent style: arrows and devices, food and weather, charts, files, people and more, sorted into{' '}
              {Object.keys(meta.categories).length} categories. Browse and copy them on the{' '}
              <Link href="/">icons page</Link>.
            </p>
            <Preview caption="A few icons at 32px">
              <Row names={FOOD} />
            </Preview>
          </>
        ),
      },
      {
        id: 'colour',
        title: 'Colour with character',
        body: (
          <>
            <p>
              Icons don&apos;t arrive in plain black. Each one is coloured for what it depicts: a cup is light brown, a
              leaf green, an alarm red, a snowflake ice blue. Icons with parts get more than one colour, like an apple
              with a brown stem or a tree with a brown trunk. When you need a quieter icon, one prop draws it in a
              single colour.
            </p>
            <p>
              Read more in <Link href="/guide/color">Colour</Link>.
            </p>
          </>
        ),
      },
      {
        id: 'light-and-dark',
        title: 'Made for light and dark',
        body: (
          <p>
            Every colour has two shades: a deep one that reads well on white and a soft, bright one for dark
            backgrounds. Icons follow your page&apos;s <code>color-scheme</code>, so they switch with your theme without
            re-rendering. See <Link href="/guide/dark-mode">Light &amp; dark mode</Link>.
          </p>
        ),
      },
      {
        id: 'small-by-design',
        title: 'Small by design',
        body: (
          <p>
            Each icon is a tiny data object of path geometry and a palette. Framework packages render that data, so
            your bundler keeps only the icons you import and the rest are tree-shaken away. The core package has no
            dependencies.
          </p>
        ),
      },
      {
        id: 'packages',
        title: 'Official packages',
        body: (
          <ul className={styles.cards}>
            {FRAMEWORKS.map((f) => (
              <li key={f.id}>
                <a className={styles.card} href={`https://www.npmjs.com/package/${f.pkg}`}>
                  <code>{f.pkg}</code>
                  <span className={styles.cardText}>
                    {f.id === 'vanilla' ? 'Icon data, SVG strings, DOM helpers and raw .svg files' : `${f.label} components`}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ),
      },
      {
        id: 'credits',
        title: 'Credits',
        body: (
          <p>
            {brand.displayName} is ISC licensed. Icon geometry comes from <a href="https://lucide.dev">Lucide</a> (ISC)
            and, for some icons, Feather (MIT).
          </p>
        ),
      },
    ],
  },
  {
    slug: 'installation',
    title: 'Installation',
    description: `Install ${brand.displayName} for your framework.`,
    lede: (
      <p>
        Pick the package for your framework. Each one ships all {count} icons, and your bundler keeps only the ones you
        import. The framework picker in the sidebar switches every example in this guide.
      </p>
    ),
    sections: [
      {
        id: 'package-managers',
        title: 'Package managers',
        body: (
          <>
            <p>
              For <FrameworkName />, install <FrameworkName pkg />:
            </p>
            <CodeTabs snippets={install} label="install command" lang="sh" />
          </>
        ),
      },
      {
        id: 'requirements',
        title: 'Requirements',
        body: (
          <ul>
            <li>React 18 or newer (works in Server Components)</li>
            <li>Vue 3.3 or newer</li>
            <li>Svelte 4 or Svelte 5</li>
            <li>Angular 17 or newer (a standalone component)</li>
            <li>Plain JavaScript: any modern browser or Node.js 18+</li>
          </ul>
        ),
      },
      {
        id: 'without-a-bundler',
        title: 'Without a bundler',
        body: (
          <>
            <p>Every icon is also a static SVG file, in light and dark shades, which you can link from a CDN:</p>
            <Code
              code={`<img src="https://unpkg.com/${p.core}/svg/coffee.svg" width="24" height="24" alt="Coffee" />\n<img src="https://unpkg.com/${p.core}/svg/dark/coffee.svg" width="24" height="24" alt="Coffee" />`}
              label="CDN image tags" lang="html"
            />
          </>
        ),
      },
    ],
  },
  {
    slug: 'getting-started',
    title: 'Getting started',
    description: `Use ${brand.displayName} in your framework.`,
    lede: (
      <p>
        This page follows the framework picker in the sidebar: <FrameworkName />. Switch it to see the same steps for
        another framework.
      </p>
    ),
    sections: [
      {
        id: 'install',
        title: 'Install',
        body: <CodeTabs snippets={perFramework((f) => `npm install ${f.pkg}`)} label="install command" lang="sh" />,
      },
      {
        id: 'use-an-icon',
        title: 'Use an icon',
        body: (
          <>
            <p>Import icons by name and drop them in. Names are PascalCase versions of the names on the icons page.</p>
            <CodeTabs snippets={perFramework((f) => USAGE[f.id].code)} label="example" />
            <Preview caption="The result: a light brown cup in its own colours, and a leaf in the text colour">
              <Icon icon={icons.Coffee} size={32} />
              <Icon icon={icons.Leaf} size={32} color="currentColor" />
            </Preview>
          </>
        ),
      },
      {
        id: 'dynamic-icons',
        title: 'Render an icon by name',
        body: (
          <>
            <p>
              When the icon comes from data, render it with the generic <code>Icon</code> component and the icon map.
              This keeps every icon in the bundle, so prefer named imports when you can.
            </p>
            <CodeTabs
              label="dynamic icon"
              snippets={{
                react: `import { icons } from '${p.core}';\nimport { Icon } from '${p.react}/icon';\n\nexport function DynamicIcon({ name }: { name: keyof typeof icons }) {\n  return <Icon icon={icons[name]} size={24} />;\n}`,
                vue: `<script setup>\nimport { icons } from '${p.core}';\nimport { Icon } from '${p.vue}';\ndefineProps({ name: String });\n</script>\n\n<template>\n  <Icon :icon="icons[name]" :size="24" />\n</template>`,
                svelte: `<script>\n  import { icons } from '${p.core}';\n  import { Icon } from '${p.svelte}';\n  export let name;\n</script>\n\n<Icon icon={icons[name]} size={24} />`,
                angular: `import { Component, input } from '@angular/core';\nimport { icons } from '${p.core}';\nimport { IconComponent } from '${p.angular}';\n\n@Component({\n  selector: 'app-dynamic-icon',\n  imports: [IconComponent],\n  template: \`<${sel} [icon]="icons[name()]" [size]="24" />\`,\n})\nexport class DynamicIconComponent {\n  readonly name = input.required<keyof typeof icons>();\n  protected readonly icons = icons;\n}`,
                vanilla: `import { icons, replaceIcons } from '${p.core}';\n\n// <i data-icon="coffee"></i>  ->  <svg …>\nreplaceIcons(icons);`,
              }}
            />
          </>
        ),
      },
      {
        id: 'notes',
        title: 'Good to know',
        body: <FrameworkNotes />,
      },
    ],
  },
  {
    slug: 'color',
    title: 'Colour',
    description: 'Character colours, and drawing icons in one colour.',
    lede: (
      <p>
        By default every icon wears its own colours. Pass <code>color</code> when you want it to match your text or
        brand instead.
      </p>
    ),
    sections: [
      {
        id: 'character-colours',
        title: 'Character colours',
        body: (
          <>
            <p>
              Colours come from a palette of 15 soft tones, chosen for each icon: food in warm browns and oranges,
              nature in greens, weather in blues, alerts in red and amber. Status marks colour the whole icon, so{' '}
              <code>bookmark-check</code> is all green and <code>user-round-minus</code> all red.
            </p>
            <Preview>
              <Row names={['Apple', 'Cherry', 'Carrot', 'TreePine', 'Droplet', 'BookmarkCheck', 'UserRoundMinus', 'Star']} />
            </Preview>
            <CodeTabs snippets={exampleCode({ icons: ['Apple'], tags: [{ icon: 'Apple' }] })} label="example" />
          </>
        ),
      },
      {
        id: 'one-colour',
        title: 'One colour',
        body: (
          <>
            <p>
              <code>color</code> draws the whole icon in one colour. Use <code>currentColor</code> to follow the
              surrounding text, which suits buttons, menus and inline text.
            </p>
            <Preview caption={<code>color=&quot;currentColor&quot;</code>}>
              <Row names={FOOD} color="currentColor" />
            </Preview>
            <CodeTabs
              snippets={exampleCode({
                icons: ['Leaf', 'Heart'],
                tags: [
                  { icon: 'Leaf', props: { color: 'currentColor' } },
                  { icon: 'Heart', props: { color: '#E83336' } },
                ],
              })}
              label="example"
            />
          </>
        ),
      },
      {
        id: 'with-css',
        title: 'With CSS',
        body: (
          <>
            <p>
              Every icon has the classes <code>{brand.classPrefix}</code> and{' '}
              <code>
                {brand.classPrefix}-{'{name}'}
              </code>
              . In one-colour mode the stroke is <code>currentColor</code>, so CSS <code>color</code> sets it:
            </p>
            <Code code={`.toolbar .${brand.classPrefix} {\n  color: #6b7280;\n}\n\n.toolbar button:hover .${brand.classPrefix} {\n  color: #111827;\n}`} label="CSS" lang="css" />
          </>
        ),
      },
    ],
  },
  {
    slug: 'dark-mode',
    title: 'Light & dark mode',
    description: 'Icons that switch shades with your theme.',
    lede: (
      <p>
        Every colour has a deep shade for light backgrounds and a soft, bright one for dark backgrounds. Icons pick
        the right one from your page&apos;s <code>color-scheme</code>, with nothing to re-render.
      </p>
    ),
    sections: [
      {
        id: 'two-shades',
        title: 'Two shades of every colour',
        body: (
          <>
            <p>
              Light shades have at least 4.2:1 contrast on white. Dark shades have at least 6.8:1 on black. The two
              previews below draw the same icons, once on each background.
            </p>
            <div className={styles.pair}>
              <Preview className={styles.swatchLight} caption="On white">
                <Row names={FOOD.slice(0, 6)} />
              </Preview>
              <Preview className={styles.swatchDark} caption="On black">
                <Row names={FOOD.slice(0, 6)} />
              </Preview>
            </div>
          </>
        ),
      },
      {
        id: 'automatic',
        title: 'Automatic (default)',
        body: (
          <>
            <p>
              Icons write each colour as CSS <code>light-dark(light, dark)</code>. The browser chooses using the
              element&apos;s <code>color-scheme</code>, so the only thing to do is set it on your dark theme:
            </p>
            <Code
              code={`:root {\n  color-scheme: light;\n}\n\n[data-theme='dark'] {\n  color-scheme: dark;\n}\n\n/* Or follow the system */\n:root {\n  color-scheme: light dark;\n}`}
              label="CSS" lang="css"
            />
            <Tip>
              Toggling a theme only changes CSS, so icons switch instantly and the same element stays on the page. This
              site works that way: press the theme button in the header.
            </Tip>
          </>
        ),
      },
      {
        id: 'pin-a-shade',
        title: 'Pin a shade',
        body: (
          <>
            <p>
              <code>mode</code> fixes one shade and writes plain hex colours, useful for emails, images and canvases
              that don&apos;t know about <code>color-scheme</code>.
            </p>
            <CodeTabs
              snippets={exampleCode({
                icons: ['Coffee'],
                tags: [
                  { icon: 'Coffee', props: { mode: 'light' } },
                  { icon: 'Coffee', props: { mode: 'dark' } },
                ],
              })}
              label="example"
            />
          </>
        ),
      },
    ],
  },
  {
    slug: 'sizing',
    title: 'Sizing',
    description: 'Set the size of an icon.',
    lede: (
      <p>
        Icons are drawn on a 24px grid and are 24px by default. <code>size</code> sets the width and height together.
      </p>
    ),
    sections: [
      {
        id: 'size-prop',
        title: 'The size prop',
        body: (
          <>
            <Preview caption="16, 20, 24, 32 and 48px">
              {[16, 20, 24, 32, 48].map((s) => (
                <Icon key={s} icon={icons.Coffee} size={s} />
              ))}
            </Preview>
            <CodeTabs snippets={exampleCode({ icons: ['Coffee'], tags: [{ icon: 'Coffee', props: { size: 48 } }] })} label="example" />
          </>
        ),
      },
      {
        id: 'with-css',
        title: 'With CSS',
        body: (
          <>
            <p>
              The SVG has a <code>viewBox</code>, so CSS can size it too. Use <code>em</code> to scale icons with text:
            </p>
            <Code code={`.${brand.classPrefix} {\n  width: 1.25em;\n  height: 1.25em;\n}`} label="CSS" lang="css" />
          </>
        ),
      },
    ],
  },
  {
    slug: 'stroke-width',
    title: 'Stroke width',
    description: 'Make icons lighter or bolder.',
    lede: (
      <p>
        The signature stroke is {brand.defaults.strokeWidth} on the 24px grid. <code>strokeWidth</code> makes icons
        lighter or bolder.
      </p>
    ),
    sections: [
      {
        id: 'stroke-width-prop',
        title: 'The strokeWidth prop',
        body: (
          <>
            <Preview caption="1, 1.25 (default), 1.5, 2 and 2.5">
              {[1, 1.25, 1.5, 2, 2.5].map((w) => (
                <Icon key={w} icon={icons.Leaf} size={40} strokeWidth={w} />
              ))}
            </Preview>
            <CodeTabs snippets={exampleCode({ icons: ['Leaf'], tags: [{ icon: 'Leaf', props: { strokeWidth: 2 } }] })} label="example" />
          </>
        ),
      },
      {
        id: 'absolute-stroke-width',
        title: 'Absolute stroke width',
        body: (
          <>
            <p>
              Normally the stroke scales with the icon. <code>absoluteStrokeWidth</code> keeps it the same number of
              pixels at every size, so large and small icons look equally heavy.
            </p>
            <Preview caption="24, 36 and 48px with absoluteStrokeWidth">
              {[24, 36, 48].map((s) => (
                <Icon key={s} icon={icons.Leaf} size={s} absoluteStrokeWidth />
              ))}
            </Preview>
            <CodeTabs
              snippets={exampleCode({ icons: ['Leaf'], tags: [{ icon: 'Leaf', props: { size: 48, absoluteStrokeWidth: true } }] })}
              label="example"
            />
          </>
        ),
      },
    ],
  },
  {
    slug: 'typescript',
    title: 'TypeScript',
    description: 'Types shipped with every package.',
    lede: <p>Every package is written in TypeScript and ships its own types. There is nothing extra to install.</p>,
    sections: [
      {
        id: 'types',
        title: 'Useful types',
        body: (
          <>
            <ul>
              <li>
                <code>IconData</code>: one icon (name, palettes and elements), from <code>{p.core}</code>
              </li>
              <li>
                <code>IconOptions</code>: the shared options (<code>size</code>, <code>color</code>, <code>mode</code>,{' '}
                <code>strokeWidth</code>, <code>absoluteStrokeWidth</code>)
              </li>
              <li>
                <code>IconMode</code>: <code>&apos;auto&apos; | &apos;light&apos; | &apos;dark&apos;</code>
              </li>
              <li>
                <code>IconProps</code>: props of the React components, which also accept every SVG attribute
              </li>
            </ul>
            <Code
              code={`import type { IconData, IconMode } from '${p.core}';\nimport type { IconProps } from '${p.react}';\n\nexport function StatusIcon({ icon, ...props }: { icon: IconData } & IconProps) {\n  // ...\n}`}
              label="TypeScript example" lang="tsx"
            />
          </>
        ),
      },
      {
        id: 'icon-names',
        title: 'Icon names',
        body: (
          <>
            <p>
              The <code>icons</code> map is fully typed, so <code>keyof typeof icons</code> is a union of every icon
              name and a typo is a compile error.
            </p>
            <Code code={`import { icons } from '${p.core}';\n\ntype IconName = keyof typeof icons; // 'Coffee' | 'Leaf' | …`} label="icon name type" lang="ts" />
          </>
        ),
      },
    ],
  },
  {
    slug: 'accessibility',
    title: 'Accessibility',
    description: 'Decorative and meaningful icons.',
    lede: (
      <p>
        Most icons sit next to text that already says what they mean, so they are hidden from assistive technology by
        default (<code>aria-hidden=&quot;true&quot;</code>).
      </p>
    ),
    sections: [
      {
        id: 'meaningful-icons',
        title: 'Icons that carry meaning',
        body: (
          <>
            <p>
              When an icon stands alone, give it a name. As soon as an icon has <code>aria-label</code>,{' '}
              <code>aria-labelledby</code> or <code>role</code>, it is exposed to assistive technology (in Angular, use
              the <code>label</code> input).
            </p>
            <CodeTabs
              snippets={exampleCode({ icons: ['TriangleAlert'], tags: [{ icon: 'TriangleAlert', props: { 'aria-label': 'Warning' } }] })}
              label="example"
            />
          </>
        ),
      },
      {
        id: 'icon-buttons',
        title: 'Icon-only buttons',
        body: (
          <>
            <p>Name the button rather than the icon, so the name is announced with the control.</p>
            <CodeTabs snippets={ICON_BUTTON} label="icon button example" />
          </>
        ),
      },
      {
        id: 'colour-and-contrast',
        title: 'Colour and contrast',
        body: (
          <p>
            Light shades have at least 4.2:1 contrast on white and dark shades at least 6.8:1 on black, above the 3:1
            WCAG asks of graphics. Don&apos;t rely on colour alone to carry meaning: a red icon still needs a label or
            text to say &quot;error&quot;.
          </p>
        ),
      },
    ],
  },
  {
    slug: 'svg-files',
    title: 'Raw SVG files',
    description: 'Static SVG files for design tools and image tags.',
    lede: (
      <p>
        <code>{p.core}</code> ships every icon as a static <code>.svg</code> file, for design tools, image tags and
        build steps that want files.
      </p>
    ),
    sections: [
      {
        id: 'file-paths',
        title: 'File paths',
        body: (
          <>
            <ul>
              <li>
                <code>{p.core}/svg/&lt;name&gt;.svg</code>: light shades
              </li>
              <li>
                <code>{p.core}/svg/dark/&lt;name&gt;.svg</code>: dark shades
              </li>
              <li>
                <code>{p.core}/meta.json</code>: names, categories, tags, colours and aliases
              </li>
            </ul>
            <Code code={`import coffeeUrl from '${p.core}/svg/coffee.svg';\nimport meta from '${p.core}/meta.json';`} label="import example" lang="ts" />
          </>
        ),
      },
      {
        id: 'svg-strings',
        title: 'SVG strings',
        body: (
          <>
            <p>
              <code>toSvg</code> returns markup with any options applied, handy for server rendering, emails and
              canvas.
            </p>
            <Code code={`import { Coffee, toSvg } from '${p.core}';\n\nconst markup = toSvg(Coffee, { size: 32, mode: 'light' });`} label="toSvg example" lang="ts" />
            <Tip>
              The icons page copies and downloads SVGs in the shades of the theme you are viewing, so they paste into
              design tools as plain colours.
            </Tip>
          </>
        ),
      },
    ],
  },
  {
    slug: 'migration',
    title: 'Migrating from Lucide',
    description: 'Switch from Lucide with minimal changes.',
    lede: (
      <p>
        {brand.displayName} uses Lucide&apos;s icon names and the same props, so switching is mostly a change of
        import.
      </p>
    ),
    sections: [
      {
        id: 'change-imports',
        title: 'Change the imports',
        body: (
          <CodeTabs snippets={FROM_LUCIDE} label="import change" lang="diff" />
        ),
      },
      {
        id: 'renamed-icons',
        title: 'Renamed icons',
        body: (
          <p>
            Lucide has renamed icons over time. {brand.displayName} keeps {aliasCount} older names as aliases, so
            imports like <code>AlarmCheck</code> keep working and point to the current icon.
          </p>
        ),
      },
      {
        id: 'differences',
        title: 'What changes',
        body: (
          <ul>
            <li>
              Icons are coloured by default. Add <code>color=&quot;currentColor&quot;</code> to keep Lucide&apos;s
              one-colour look.
            </li>
            <li>
              The default stroke is {brand.defaults.strokeWidth} instead of 2. Set <code>strokeWidth</code> to change it.
            </li>
            <li>
              Class names are <code>{brand.classPrefix}</code> and{' '}
              <code>
                {brand.classPrefix}-{'{name}'}
              </code>{' '}
              instead of <code>lucide</code> and <code>lucide-{'{name}'}</code>.
            </li>
          </ul>
        ),
      },
    ],
  },
  {
    slug: 'props',
    title: 'Props',
    description: 'Every option, in every package.',
    lede: (
      <p>
        The same options work in every package: as props in React, Vue and Svelte, as inputs on{' '}
        <code>&lt;{sel}&gt;</code> in Angular, and as options to <code>toSvg</code> and <code>createElement</code>.
      </p>
    ),
    sections: [
      {
        id: 'options',
        title: 'Options',
        body: (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Type</th>
                  <th scope="col">Default</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {PROPS.map((prop) => (
                  <tr key={prop.name}>
                    <th scope="row">
                      <code>{prop.name}</code>
                    </th>
                    <td>
                      <code>{prop.type}</code>
                    </td>
                    <td>
                      <code>{prop.fallback}</code>
                    </td>
                    <td>{prop.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      },
      {
        id: 'svg-attributes',
        title: 'SVG attributes',
        body: (
          <p>
            Anything else, like <code>className</code>, <code>style</code>, <code>onClick</code> or{' '}
            <code>aria-label</code>, is passed through to the <code>&lt;svg&gt;</code> element.
          </p>
        ),
      },
    ],
  },
];

export const docBySlug = (slug: string) => DOCS.find((d) => d.slug === slug);

/** Framework-specific notes for Getting started. */
function FrameworkNotes() {
  return <FrameworkNoteText notes={perFramework((f) => USAGE[f.id].note)} />;
}

