import { icons, meta, type IconData } from './generated/packages';

export interface CatalogEntry {
  name: string;
  component: string;
  tags: readonly string[];
  aliases: readonly string[];
  custom: boolean;
  data: IconData;
  /** Lower-cased text searched against. */
  haystack: string;
}

type MetaIcon = { component: string; tags: string[]; aliases?: string[]; custom?: boolean };
const metaIcons = meta.icons as Record<string, MetaIcon>;
const byComponent = icons as unknown as Record<string, IconData>;

/** Every icon once (aliases resolved), in alphabetical order. */
export const catalog: CatalogEntry[] = Object.entries(metaIcons).map(([name, info]) => ({
  name,
  component: info.component,
  tags: info.tags,
  aliases: info.aliases ?? [],
  custom: Boolean(info.custom),
  data: byComponent[info.component],
  haystack: [name, ...info.tags, ...(info.aliases ?? [])].join(' ').toLowerCase(),
}));

export const catalogByName = new Map(catalog.map((entry) => [entry.name, entry]));

/**
 * Rank icons for a query: exact name, then name prefix, then name contains,
 * then tag/alias matches. Every word must match somewhere.
 */
export function search(query: string): CatalogEntry[] {
  const words = query.toLowerCase().trim().split(/[\s,]+/).filter(Boolean);
  if (!words.length) return catalog;
  const q = words.join('-');
  const scored: { entry: CatalogEntry; score: number }[] = [];
  for (const entry of catalog) {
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
