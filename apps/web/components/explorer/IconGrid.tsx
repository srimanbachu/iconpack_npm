'use client';

import { memo, useCallback, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import type { CatalogEntry } from '@/lib/catalog';
import { Icon } from '@/lib/generated/packages';
import styles from './IconGrid.module.css';

interface Props {
  entries: CatalogEntry[];
  selected: string | null;
  /** Name that owns the roving tab stop. */
  focusName: string | null;
  onSelect: (name: string) => void;
  onFocusName: (name: string) => void;
  onContextMenu: (name: string, position: { x: number; y: number }) => void;
}

/*
 * Grid icons render once with package defaults. Size, colour, stroke and
 * fill are applied through CSS variables set on the container, so dragging
 * a slider restyles 2,000+ icons without re-rendering any of them.
 */
const Cell = memo(function Cell({
  entry,
  selected,
  tabbable,
}: {
  entry: CatalogEntry;
  selected: boolean;
  tabbable: boolean;
}) {
  return (
    <div
      role="option"
      id={`icon-${entry.name}`}
      data-name={entry.name}
      aria-selected={selected}
      tabIndex={tabbable ? 0 : -1}
      className={styles.cell}
      title={entry.name}
    >
      <Icon icon={entry.data} className={styles.icon} />
      <span className={styles.label}>{entry.name}</span>
    </div>
  );
});

export function IconGrid({ entries, selected, focusName, onSelect, onFocusName, onContextMenu }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const tabStop = focusName && entries.some((e) => e.name === focusName) ? focusName : entries[0]?.name;

  const cellFrom = (target: EventTarget | null) => (target as HTMLElement | null)?.closest<HTMLElement>('[role="option"]');

  const columns = useCallback(() => {
    const cells = ref.current?.children;
    if (!cells?.length) return 1;
    const top = (cells[0] as HTMLElement).offsetTop;
    let n = 0;
    while (n < cells.length && (cells[n] as HTMLElement).offsetTop === top) n++;
    return Math.max(1, n);
  }, []);

  const move = (from: HTMLElement, delta: number | 'start' | 'end') => {
    const cells = Array.from(ref.current?.children ?? []) as HTMLElement[];
    const i = cells.indexOf(from);
    const next =
      delta === 'start' ? 0 : delta === 'end' ? cells.length - 1 : Math.max(0, Math.min(cells.length - 1, i + delta));
    const el = cells[next];
    if (el) {
      el.focus();
      el.scrollIntoView({ block: 'nearest' });
      onFocusName(el.dataset.name!);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const cell = cellFrom(e.target);
    if (!cell) return;
    const keys: Record<string, number | 'start' | 'end'> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns(),
      ArrowUp: -columns(),
      Home: 'start',
      End: 'end',
    };
    if (e.key in keys) {
      e.preventDefault();
      move(cell, keys[e.key]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(cell.dataset.name!);
    } else if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const r = cell.getBoundingClientRect();
      onContextMenu(cell.dataset.name!, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }
  };

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const cell = cellFrom(e.target);
    if (!cell) return;
    onFocusName(cell.dataset.name!);
    onSelect(cell.dataset.name!);
  };

  const onRightClick = (e: MouseEvent<HTMLDivElement>) => {
    const cell = cellFrom(e.target);
    if (!cell) return;
    e.preventDefault();
    cell.focus();
    onFocusName(cell.dataset.name!);
    onContextMenu(cell.dataset.name!, { x: e.clientX, y: e.clientY });
  };

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label="Icons"
      className={styles.grid}
      onKeyDown={onKeyDown}
      onClick={onClick}
      onContextMenu={onRightClick}
    >
      {entries.map((entry) => (
        <Cell key={entry.name} entry={entry} selected={entry.name === selected} tabbable={entry.name === tabStop} />
      ))}
    </div>
  );
}
