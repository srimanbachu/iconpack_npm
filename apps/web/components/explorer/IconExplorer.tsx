'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { catalog, catalogByName, search } from '@/lib/catalog';
import { copyText, downloadPng, downloadSvg } from '@/lib/browser';
import { COPIED_LABEL, COPY_ACTIONS, DEFAULT_SETTINGS, snippet, type IconSettings, type SnippetKind } from '@/lib/snippets';
import { CopyMenu, type MenuItem } from '../CopyMenu';
import { useToast } from '../Toast';
import { UiIcon } from '../UiIcon';
import { Controls } from './Controls';
import { IconDetail } from './IconDetail';
import { IconGrid } from './IconGrid';
import styles from './IconExplorer.module.css';

const MENU_ITEMS: MenuItem[] = [
  ...COPY_ACTIONS.map((a) => ({ id: a.kind, label: a.label })),
  { id: 'svg', label: 'Copy SVG', separated: true },
  { id: 'download-svg', label: 'Download SVG' },
];

/** Below this width the detail panel overlays the grid instead of sitting beside it. */
const OVERLAY_QUERY = '(max-width: 1180px)';
const number = new Intl.NumberFormat('en-US');

interface MenuState {
  name: string;
  position: { x: number; y: number };
  returnFocus: HTMLElement | null;
}

export function IconExplorer() {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(() => search(deferredQuery), [deferredQuery]);
  const [settings, setSettings] = useState<IconSettings>(DEFAULT_SETTINGS);
  const [selected, setSelected] = useState<string | null>(null);
  const [focusName, setFocusName] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelHeadingRef = useRef<HTMLDivElement>(null);
  const entry = selected ? catalogByName.get(selected) ?? null : null;

  // Restore ?icon= and ?q= so links to an icon are shareable.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const icon = params.get('icon');
    if (q) setQuery(q);
    if (icon && catalogByName.has(icon)) {
      setSelected(icon);
      setFocusName(icon);
      requestAnimationFrame(() => document.getElementById(`icon-${icon}`)?.scrollIntoView({ block: 'center' }));
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (deferredQuery) params.set('q', deferredQuery);
    else params.delete('q');
    if (selected) params.set('icon', selected);
    else params.delete('icon');
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }, [deferredQuery, selected]);

  // A new search while scrolled deep into the grid jumps back to the top
  // of the results so the first matches are visible.
  const sectionRef = useRef<HTMLElement>(null);
  const lastQuery = useRef(deferredQuery);
  useEffect(() => {
    if (lastQuery.current === deferredQuery) return;
    lastQuery.current = deferredQuery;
    const section = sectionRef.current;
    if (section && section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({ block: 'start' });
    }
  }, [deferredQuery]);

  const select = useCallback((name: string) => {
    setSelected(name);
    if (window.matchMedia(OVERLAY_QUERY).matches) {
      requestAnimationFrame(() => panelHeadingRef.current?.focus());
    }
  }, []);

  const closeDetail = useCallback(() => {
    const name = selected;
    setSelected(null);
    if (name) document.getElementById(`icon-${name}`)?.focus({ preventScroll: true });
  }, [selected]);

  // "/" focuses search; Escape closes the detail panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      } else if (e.key === 'Escape' && !menu && selected && !typing) {
        closeDetail();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu, selected, closeDetail]);

  const copy = useCallback(
    async (name: string, kind: SnippetKind) => {
      const item = catalogByName.get(name);
      if (!item) return;
      const ok = await copyText(snippet(kind, item.data, item.component, settings));
      toast(ok ? `Copied ${COPIED_LABEL[kind]}` : 'Copy failed - try again or use Download SVG', ok ? 'success' : 'error');
    },
    [settings, toast],
  );

  const download = useCallback(
    async (name: string, format: 'svg' | 'png') => {
      const item = catalogByName.get(name);
      if (!item) return;
      const svg = snippet('svg', item.data, item.component, settings);
      if (format === 'svg') downloadSvg(`${name}.svg`, svg);
      else {
        // PNGs need a concrete colour; currentColor would render black.
        const color = settings.color === 'currentColor' ? '#D5D5D5' : settings.color;
        const pngSvg = snippet('svg', item.data, item.component, { ...settings, color });
        await downloadPng(`${name}.png`, pngSvg, settings.size * 4);
      }
      toast(`Downloaded ${name}.${format}`);
    },
    [settings, toast],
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

  const gridVars = {
    '--icon-size': `${settings.size}px`,
    '--icon-stroke': settings.strokeWidth,
    '--icon-fill': settings.fillOpacity,
    ...(settings.color !== 'currentColor' ? { '--icon-color': settings.color } : {}),
  } as CSSProperties;

  const summary = deferredQuery.trim()
    ? `${number.format(results.length)} ${results.length === 1 ? 'icon' : 'icons'} for “${deferredQuery.trim()}”`
    : `${number.format(catalog.length)} icons`;

  return (
    <section ref={sectionRef} id="icons" className={styles.explorer} aria-label="Icon explorer">
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <label htmlFor="icon-search" className="visually-hidden">
            Search icons
          </label>
          <UiIcon name="Search" size={18} className={styles.searchIcon} />
          <input
            ref={searchRef}
            id="icon-search"
            type="search"
            placeholder="Search icons, e.g. chef, arrow, file"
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
        <p className={styles.count} aria-live="polite">
          {summary}
        </p>
        <button
          type="button"
          className={`btn ${styles.customizeToggle}`}
          aria-expanded={controlsOpen}
          aria-controls="customize-panel"
          onClick={() => setControlsOpen((o) => !o)}
        >
          <UiIcon name="SlidersHorizontal" size={16} />
          Customize
        </button>
      </div>

      <div className={styles.layout} data-has-detail={entry ? true : undefined} style={gridVars}>
        <aside id="customize-panel" className={styles.sidebar} data-open={controlsOpen || undefined}>
          <Controls settings={settings} onChange={setSettings} />
        </aside>

        <div className={styles.results}>
          {results.length > 0 ? (
            <IconGrid
              entries={results}
              selected={selected}
              focusName={focusName}
              onSelect={select}
              onFocusName={setFocusName}
              onContextMenu={openMenu}
            />
          ) : (
            <div className={styles.empty}>
              <UiIcon name="SearchX" size={32} />
              <p>
                No icons match <strong>“{deferredQuery.trim()}”</strong>.
              </p>
              <p className={styles.emptyHint}>Try a broader word such as “arrow”, “file” or “user”.</p>
              <button type="button" className="btn" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          )}
        </div>

        <aside
          className={styles.panel}
          data-open={entry ? true : undefined}
          aria-labelledby={entry ? 'detail-heading' : undefined}
          aria-label={entry ? undefined : 'Icon details'}
        >
          {entry ? (
            <div ref={panelHeadingRef} tabIndex={-1} className={styles.panelInner}>
              <IconDetail
                entry={entry}
                settings={settings}
                onClose={closeDetail}
                onCopy={(kind) => copy(entry.name, kind)}
                onDownload={(format) => download(entry.name, format)}
                onOpenMenu={(anchor) => {
                  const r = anchor.getBoundingClientRect();
                  openMenu(entry.name, { x: r.left, y: r.bottom + 6 });
                }}
              />
            </div>
          ) : (
            <div className={styles.placeholder}>
              <UiIcon name="MousePointerClick" size={28} />
              <p>Select an icon to preview it and copy it for your framework.</p>
              <p className={styles.emptyHint}>Right-click any icon for quick copy.</p>
            </div>
          )}
        </aside>
        {entry && <button type="button" className={styles.scrim} aria-label="Close icon details" onClick={closeDetail} tabIndex={-1} />}
      </div>

      {menu && (
        <CopyMenu
          position={menu.position}
          items={MENU_ITEMS}
          label={`Copy ${menu.name}`}
          onSelect={onMenuSelect}
          onClose={closeMenu}
        />
      )}
    </section>
  );
}
