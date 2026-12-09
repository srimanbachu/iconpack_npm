import { brand, toSvg, type IconData } from './generated/packages';

/** Customisation chosen in the explorer. */
export interface IconSettings {
  size: number;
  strokeWidth: number;
  fillOpacity: number;
  /** `currentColor` or a hex value. */
  color: string;
}

export const DEFAULT_SETTINGS: IconSettings = {
  size: brand.defaults.size,
  strokeWidth: brand.defaults.strokeWidth,
  fillOpacity: brand.defaults.fillOpacity,
  color: 'currentColor',
};

export type SnippetKind = 'svg' | 'jsx' | 'component' | 'vue' | 'svelte' | 'angular';

/** Only the props that differ from the package defaults. */
function changed(settings: IconSettings) {
  const d = DEFAULT_SETTINGS;
  const out: { name: string; value: number | string }[] = [];
  if (settings.size !== d.size) out.push({ name: 'size', value: settings.size });
  if (settings.color !== d.color) out.push({ name: 'color', value: settings.color });
  if (settings.strokeWidth !== d.strokeWidth) out.push({ name: 'strokeWidth', value: settings.strokeWidth });
  if (settings.fillOpacity !== d.fillOpacity) out.push({ name: 'fillOpacity', value: settings.fillOpacity });
  return out;
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export function snippet(kind: SnippetKind, icon: IconData, component: string, settings: IconSettings): string {
  const props = changed(settings);
  switch (kind) {
    case 'component':
      return component;
    case 'svg':
      return toSvg(icon, {
        size: settings.size,
        strokeWidth: settings.strokeWidth,
        fillOpacity: settings.fillOpacity,
        color: settings.color,
      });
    case 'jsx':
    case 'svelte': {
      const attrs = props.map(({ name, value }) => (typeof value === 'number' ? ` ${name}={${value}}` : ` ${name}="${value}"`));
      return `<${component}${attrs.join('')} />`;
    }
    case 'vue': {
      const attrs = props.map(({ name, value }) =>
        typeof value === 'number' ? ` :${kebab(name)}="${value}"` : ` ${kebab(name)}="${value}"`,
      );
      return `<${component}${attrs.join('')} />`;
    }
    case 'angular': {
      const attrs = props.map(({ name, value }) =>
        typeof value === 'number' ? ` [${name}]="${value}"` : ` ${name}="${value}"`,
      );
      return `<${brand.angularSelector} [icon]="${component}"${attrs.join('')} />`;
    }
  }
}

/** Import line to show beside a snippet. */
export function importLine(kind: SnippetKind, component: string): string | null {
  const p = brand.packages;
  switch (kind) {
    case 'jsx':
      return `import { ${component} } from '${p.react}';`;
    case 'vue':
      return `import { ${component} } from '${p.vue}';`;
    case 'svelte':
      return `import { ${component} } from '${p.svelte}';`;
    case 'angular':
      return `import { IconComponent, ${component} } from '${p.angular}';`;
    default:
      return null;
  }
}

export const COPY_ACTIONS: { kind: SnippetKind; label: string }[] = [
  { kind: 'jsx', label: 'Copy JSX' },
  { kind: 'component', label: 'Copy Component Name' },
  { kind: 'vue', label: 'Copy Vue' },
  { kind: 'svelte', label: 'Copy Svelte' },
  { kind: 'angular', label: 'Copy Angular' },
];

export const COPIED_LABEL: Record<SnippetKind, string> = {
  svg: 'SVG',
  jsx: 'JSX',
  component: 'component name',
  vue: 'Vue snippet',
  svelte: 'Svelte snippet',
  angular: 'Angular snippet',
};
