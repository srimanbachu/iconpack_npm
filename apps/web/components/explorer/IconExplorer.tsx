'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { browse, catalog, catalogByName, categoryById, SORTS, type SortKey } from '@/lib/catalog';
import { copyText, downloadPng, downloadSvg } from '@/lib/browser';
import { currentTheme } from '@/lib/theme';
import { toSvg } from '@/lib/generated/packages';
import { COPIED_LABEL, COPY_ACTIONS, snippet, type IconStyle, type SnippetKind } from '@/lib/snippets';
import { CopyMenu, type MenuItem } from '../CopyMenu';
import { useToast } from '../Toast';
import { UiIcon } from '../UiIcon';
import { IconDialog } from './IconDialog';
import { IconGrid } from './IconGrid';
import { Sidebar } from './Sidebar';
import styles from './IconExplorer.module.css';

const MENU_ITEMS: MenuItem[] = [
  ...COPY_ACTIONS.map((a) => ({ id: a.kind, label: a.label })),
  { id: 'svg', label: 'Copy SVG', separated: true },
  { id: 'download-svg', label: 'Download SVG' },
];

/** Icons shown at first, and added by each "Show more". */
const PAGE = 96;
const number = new Intl.NumberFormat('en-US');
const isSort = (v: string | null): v is SortKey => SORTS.some((s) => s.id === v);

interface MenuState {
  name: string;
  position: { x: number; y: number };
  returnFocus: HTMLElement | null;
}

export function IconExplorer() {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('best');
  const [visible, setVisible] = useState(PAGE);
  const [style, setStyle] = useState<IconStyle>('color');
  const [selected, setSelected] = useState<string | null>(null);
  const [focusName, setFocusName] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => browse({ query: deferredQuery, category, sort }), [deferredQuery, category, sort]);
  const shown = results.slice(0, visible);
  const entry = selected ? (catalogByName.get(selected) ?? null) : null;

  // Restore ?q= ?type= ?sort= ?icon= so views and icons are shareable.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const type = params.get('type');
    const s = params.get('sort');
    const icon = params.get('icon');
    if (q) setQuery(q);
    if (type && categoryById.has(type)) setCategory(type);
    if (isSort(s)) setSort(s);
    if (icon && catalogByName.has(icon)) {
      setSelected(icon);
      setFocusName(icon);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (deferredQuery) params.set('q', deferredQuery);
    if (category) params.set('type', category);
    if (sort !== 'best') params.set('sort', sort);
    if (selected) params.set('icon', selected);
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [deferredQuery, category, sort, selected]);

  // A new view starts at the first page, scrolled to the top of the results.
  const viewKey = `${deferredQuery}|${category}|${sort}`;
  const lastView = useRef(viewKey);
  useEffect(() => {
    if (lastView.current === viewKey) return;
    lastView.current = viewKey;
    setVisible(PAGE);
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' });
  }, [viewKey]);

  // "/" focuses search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"], dialog');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const copy = useCallback(
    async (name: string, kind: SnippetKind) => {
      const item = catalogByName.get(name);
      if (!item) return;
      const ok = await copyText(snippet(kind, item.data, item.component, style, currentTheme()));
      toast(ok ? `Copied ${COPIED_LABEL[kind]}` : 'Copy failed - try again or use Download SVG', ok ? 'success' : 'error');
    },
    [style, toast],
  );

  const download = useCallback(
    async (name: string, format: 'svg' | 'png') => {
      const item = catalogByName.get(name);
      if (!item) return;
      if (format === 'svg') downloadSvg(`${name}.svg`, snippet('svg', item.data, item.component, style, currentTheme()));
      else {
        // A PNG needs concrete colours: the current theme's shades, or the
        // text colour for one-colour icons.
        const color = style === 'mono' ? getComputedStyle(document.body).color : undefined;
        await downloadPng(`${name}.png`, toSvg(item.data, { size: 256, color, mode: currentTheme() }), 256);
      }
      toast(`Downloaded ${name}.${format}`);
    },
    [style, toast],
  );

  const openMenu = useCallback((name: string, position: { x: number; y: number }) => {
    setMenu({ name, position, returnFocus: document.activeElement as HTMLElement | null });
  }, []);

  const closeMenu = useCallback(
    (reason: 'select' | 'dismiss') => {
      const target = menu?.returnFocus;
      setMenu(null);
      if (reason === 'dismiss' || target?.isConnected) target?.focus({ preventScroll: true });
    },
    [menu],
  );

  const onMenuSelect = (id: string) => {
    if (!menu) return;
    if (id === 'download-svg') download(menu.name, 'svg');
    else copy(menu.name, id as SnippetKind);
  };

  const pickCategory = useCallback((id: string | null) => setCategory(id), []);

  // Deep link to an icon beyond the first page: show enough to include it.
  useEffect(() => {
    if (!selected) return;
    const i = results.findIndex((e) => e.name === selected);
    if (i >= visible) setVisible(Math.ceil((i + 1) / PAGE) * PAGE);
  }, [selected, results, visible]);

  const showMore = () => {
    const firstNew = results[visible]?.name;
    setVisible((v) => v + PAGE);
    // Move focus to the first newly shown icon so keyboard users continue there.
    if (firstNew) {
      setFocusName(firstNew);
      requestAnimationFrame(() => document.getElementById(`icon-${firstNew}`)?.focus({ preventScroll: true }));
    }
  };

  const title = category ? categoryById.get(category)!.title : 'All icons';
  const q = deferredQuery.trim();

  return (
    <div className={styles.layout}>
      <Sidebar current={category} onChange={pickCategory} />

      <section className={styles.main} aria-labelledby="results-heading">
        <div ref={topRef} className={styles.toolbar}>
          <div className={styles.search}>
            <label htmlFor="icon-search" className="visually-hidden">
              Search icons
            </label>
            <UiIcon name="Search" size={18} className={styles.searchIcon} />
            <input
              ref={searchRef}
              id="icon-search"
              type="search"
              placeholder={`Search ${number.format(catalog.length)} icons`}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && query) {
                  e.stopPropagation();
                  setQuery('');
                }
              }}
              className={styles.searchInput}
            />
            <kbd className={styles.kbd} aria-hidden="true">
              /
            </kbd>
          </div>
          <label className={styles.sort}>
            <span>Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <UiIcon name="ChevronDown" size={14} className={styles.sortChevron} />
          </label>
        </div>

        <div className={styles.heading}>
          <h1 id="results-heading" className={styles.title}>
            {title}
          </h1>
          <p className={styles.count} aria-live="polite">
            {q
              ? `${number.format(results.length)} ${results.length === 1 ? 'match' : 'matches'} for “${q}”`
              : `${number.format(results.length)} icons`}
          </p>
        </div>

        {results.length > 0 ? (
          <>
            <IconGrid
              entries={shown}
              selected={selected}
              focusName={focusName}
              onSelect={setSelected}
              onFocusName={setFocusName}
              onContextMenu={openMenu}
            />
            <div className={styles.more}>
              <p className={styles.count}>
                Showing {number.format(shown.length)} of {number.format(results.length)}
              </p>
              {shown.length < results.length && (
                <button type="button" className="btn" onClick={showMore}>
                  Show more
                  <UiIcon name="ChevronDown" size={16} />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className={styles.empty}>
            <UiIcon name="SearchX" size={32} />
            <p>
              No icons match <strong>“{q}”</strong>
              {category ? ` in ${title}` : ''}.
            </p>
            <div className={styles.emptyActions}>
              <button type="button" className="btn" onClick={() => setQuery('')}>
                Clear search
              </button>
              {category && (
                <button type="button" className="btn btn-ghost" onClick={() => setCategory(null)}>
                  Search all icons
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {entry && (
        <IconDialog
          key={entry.name}
          entry={entry}
          style={style}
          onStyleChange={setStyle}
          onClose={() => setSelected(null)}
          onCopy={(kind) => copy(entry.name, kind)}
          onDownload={(format) => download(entry.name, format)}
        />
      )}

      {menu && (
        <CopyMenu
          position={menu.position}
          items={MENU_ITEMS}
          label={`Copy ${menu.name}`}
          onSelect={onMenuSelect}
          onClose={closeMenu}
        />
      )}
    </div>
  );
}
