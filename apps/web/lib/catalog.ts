import { icons, meta, type IconData } from './generated/packages';

export interface CatalogEntry {
  name: string;
  component: string;
  tags: readonly string[];
  aliases: readonly string[];
  categories: readonly string[];
  /** Most specific category - decides where the icon sits in "By type" order. */
  primary: string;
  /** Main character colour, e.g. #E8787A. */
  color: string;
  custom: boolean;
  data: IconData;
  /** Lower-cased text searched against. */
  haystack: string;
}

export interface Category {
  id: string;
  title: string;
  /** Icon that represents the category. */
  icon: string;
  count: number;
}

type MetaIcon = {
  component: string;
  categories: string[];
  color: string;
  tags: string[];
  aliases?: string[];
  custom?: boolean;
};
const metaIcons = meta.icons as Record<string, MetaIcon>;
const metaCategories = meta.categories as Record<string, { title: string; icon: string }>;
const byComponent = icons as unknown as Record<string, IconData>;

const counts = new Map<string, number>();
for (const info of Object.values(metaIcons)) for (const c of info.categories) counts.set(c, (counts.get(c) ?? 0) + 1);

/** Every category, alphabetical by title. */
export const categories: Category[] = Object.entries(metaCategories)
  .map(([id, c]) => ({ id, title: c.title, icon: c.icon, count: counts.get(id) ?? 0 }))
  .filter((c) => c.count > 0)
  .sort((a, b) => a.title.localeCompare(b.title));

export const categoryById = new Map(categories.map((c) => [c.id, c]));

/** Every icon once (aliases resolved), in alphabetical order. */
export const catalog: CatalogEntry[] = Object.entries(metaIcons).map(([name, info]) => {
  const primary = [...info.categories].sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0))[0] ?? '';
  return {
    name,
    component: info.component,
    tags: info.tags,
    aliases: info.aliases ?? [],
    categories: info.categories,
    primary,
    color: info.color,
    custom: Boolean(info.custom),
    data: byComponent[info.component],
    haystack: [name, ...info.tags, ...(info.aliases ?? []), ...info.categories].join(' ').toLowerCase(),
  };
});

export const catalogByName = new Map(catalog.map((entry) => [entry.name, entry]));

/**
 * Rank icons for a query: exact name, then name prefix, then name contains,
 * then tag/alias matches. Every word must match somewhere.
 */
function rank(entries: CatalogEntry[], query: string): CatalogEntry[] {
  const words = query.toLowerCase().trim().split(/[\s,]+/).filter(Boolean);
  if (!words.length) return entries;
  const q = words.join('-');
  const scored: { entry: CatalogEntry; score: number }[] = [];
  for (const entry of entries) {
    if (!words.every((w) => entry.haystack.includes(w))) continue;
    let score = 4;
    if (entry.name === q) score = 0;
    else if (entry.name.startsWith(q)) score = 1;
    else if (entry.name.includes(q)) score = 2;
    else if (entry.tags.some((t) => t === words[0])) score = 3;
    scored.push({ entry, score });
  }
  return scored.sort((a, b) => a.score - b.score || a.entry.name.localeCompare(b.entry.name)).map((s) => s.entry);
}

export type SortKey = 'best' | 'type' | 'name' | 'name-desc' | 'color';

export const SORTS: { id: SortKey; label: string }[] = [
  { id: 'best', label: 'Best match' },
  { id: 'type', label: 'Type' },
  { id: 'name', label: 'Name A–Z' },
  { id: 'name-desc', label: 'Name Z–A' },
  { id: 'color', label: 'Colour' },
];

/** Hue order for "Colour": warm to cool, greys last. */
function hueKey(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d / max < 0.16) return 1000 + max; // neutral greys and slate
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return h < 345 ? h : h - 360;
}
const hues = new Map(catalog.map((e) => [e.name, hueKey(e.color)]));

const byName = (a: CatalogEntry, b: CatalogEntry) => a.name.localeCompare(b.name);
const byType = (a: CatalogEntry, b: CatalogEntry) =>
  (categoryById.get(a.primary)?.title ?? '').localeCompare(categoryById.get(b.primary)?.title ?? '') || byName(a, b);

/** Icons for the current view: category filter, then search, then order. */
export function browse({ query, category, sort }: { query: string; category: string | null; sort: SortKey }) {
  let list = category ? catalog.filter((e) => e.categories.includes(category)) : catalog;
  const searching = query.trim().length > 0;
  if (searching) list = rank(list, query);
  switch (sort) {
    case 'best':
      return searching ? list : [...list].sort(category ? byName : byType);
    case 'type':
      return [...list].sort(byType);
    case 'name':
      return [...list].sort(byName);
    case 'name-desc':
      return [...list].sort((a, b) => byName(b, a));
    case 'color':
      return [...list].sort((a, b) => hues.get(a.name)! - hues.get(b.name)! || byName(a, b));
  }
}
