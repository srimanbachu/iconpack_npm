import { brand } from '../generated/packages';
import type { Framework } from '../install';

/** A prop value as written in examples: strings stay strings, the rest are expressions. */
type PropValue = string | number | boolean;
export type Example = { icons: string[]; tags: { icon: string; props?: Record<string, PropValue> }[] };

const p = brand.packages;

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function attrs(fw: Framework, props: Record<string, PropValue> = {}) {
  return Object.entries(props)
    .map(([k, v]) => {
      if (v === true) return fw === 'vue' ? ` ${kebab(k)}` : ` ${k}`;
      if (typeof v === 'string') return ` ${fw === 'vue' ? kebab(k) : k}="${v}"`;
      if (fw === 'vue') return ` :${kebab(k)}="${v}"`;
      if (fw === 'angular') return ` [${k}]="${v}"`;
      return ` ${k}={${v}}`;
    })
    .join('');
}

const js = (v: PropValue) => (typeof v === 'string' ? `'${v}'` : String(v));

/** One example written for every framework, so the guide follows the picker. */
export function exampleCode(ex: Example): Record<Framework, string> {
  const list = ex.icons.join(', ');
  const tags = (fw: Framework, indent = '') =>
    ex.tags
      .map((t) =>
        fw === 'angular'
          ? `${indent}<${brand.angularSelector} [icon]="${t.icon}"${attrs(fw, t.props)} />`
          : `${indent}<${t.icon}${attrs(fw, t.props)} />`,
      )
      .join('\n');
  const multi = ex.tags.length > 1;
  return {
    react: `import { ${list} } from '${p.react}';

export function Example() {
  return ${multi ? `(\n    <>\n${tags('react', '      ')}\n    </>\n  )` : tags('react')};
}`,
    vue: `<script setup>
import { ${list} } from '${p.vue}';
</script>

<template>
${tags('vue', '  ')}
</template>`,
    svelte: `<script>
  import { ${list} } from '${p.svelte}';
</script>

${tags('svelte')}`,
    angular: `import { Component } from '@angular/core';
import { IconComponent, ${list} } from '${p.angular}';

@Component({
  selector: 'app-example',
  imports: [IconComponent],
  template: \`
${tags('angular', '    ')}
  \`,
})
export class ExampleComponent {
${ex.icons.map((i) => `  protected readonly ${i} = ${i};`).join('\n')}
}`,
    vanilla: `import { ${list}, toSvg } from '${p.core}';

${ex.tags
  .map((t) => {
    const o = Object.entries(t.props ?? {});
    return `toSvg(${t.icon}${o.length ? `, { ${o.map(([k, v]) => `${k}: ${js(v)}`).join(', ')} }` : ''});`;
  })
  .join('\n')}`,
  };
}
