/** The guide's pages, in reading order, grouped like the sidebar shows them. */
export type DocLink = { slug: string; title: string };
export type DocGroup = { title: string; framework?: true; items: DocLink[] };

export const DOC_GROUPS: DocGroup[] = [
  {
    title: 'Introduction',
    items: [
      { slug: '', title: 'What is Floo Icons?' },
      { slug: 'installation', title: 'Installation' },
    ],
  },
  {
    title: 'Framework',
    framework: true,
    items: [{ slug: 'getting-started', title: 'Getting started' }],
  },
  {
    title: 'Basics',
    items: [
      { slug: 'color', title: 'Colour' },
      { slug: 'dark-mode', title: 'Light & dark mode' },
      { slug: 'sizing', title: 'Sizing' },
      { slug: 'stroke-width', title: 'Stroke width' },
    ],
  },
  {
    title: 'Advanced',
    items: [
      { slug: 'typescript', title: 'TypeScript' },
      { slug: 'accessibility', title: 'Accessibility' },
      { slug: 'svg-files', title: 'Raw SVG files' },
      { slug: 'migration', title: 'Migrating from Lucide' },
    ],
  },
  {
    title: 'Reference',
    items: [{ slug: 'props', title: 'Props' }],
  },
];

export const DOC_ORDER: DocLink[] = DOC_GROUPS.flatMap((g) => g.items);

export const docHref = (slug: string) => (slug ? `/guide/${slug}` : '/guide');

/** Previous and next pages, for the links at the foot of each page. */
export function neighbours(slug: string) {
  const i = DOC_ORDER.findIndex((d) => d.slug === slug);
  return { prev: DOC_ORDER[i - 1], next: DOC_ORDER[i + 1] };
}
