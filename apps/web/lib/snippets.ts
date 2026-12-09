import { brand, toSvg, type IconData } from './generated/packages';

/** How copied icons are coloured. */
export type IconStyle = 'color' | 'mono';

export const STYLES: { id: IconStyle; label: string }[] = [
  { id: 'color', label: 'Colour' },
  { id: 'mono', label: 'One colour' },
];

export type SnippetKind = 'svg' | 'jsx' | 'component' | 'vue' | 'svelte' | 'angular';

/**
 * Code for one icon. Character colours are the package default (they follow
 * the page's light/dark color-scheme), so they need no props; one colour is
 * `color="currentColor"` (follows the text colour). A raw SVG is pasted into
 * tools that don't know CSS light-dark(), so it gets the shades of `theme`.
 */
export function snippet(
  kind: SnippetKind,
  icon: IconData,
  component: string,
  style: IconStyle,
  theme: 'light' | 'dark' = 'light',
): string {
  const mono = style === 'mono';
  switch (kind) {
    case 'component':
      return component;
    case 'svg':
      return toSvg(icon, mono ? { color: 'currentColor' } : { mode: theme });
    case 'jsx':
    case 'svelte':
    case 'vue':
      return `<${component}${mono ? ' color="currentColor"' : ''} />`;
    case 'angular':
      return `<${brand.angularSelector} [icon]="${component}"${mono ? ' color="currentColor"' : ''} />`;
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
