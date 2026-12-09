'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import styles from './CopyMenu.module.css';

export interface MenuItem {
  id: string;
  label: string;
  /** Visually separates this item from the previous one. */
  separated?: boolean;
}

interface Props {
  /** Viewport coordinates of the menu's top-left corner (before clamping). */
  position: { x: number; y: number };
  items: MenuItem[];
  label: string;
  onSelect: (id: string) => void;
  /** Called on Escape, Tab, outside click, wheel/touch scroll or after a selection. */
  onClose: (reason: 'select' | 'dismiss') => void;
}

/**
 * Floating menu used both as the "Copy as" dropdown and as the grid's
 * right-click menu. Follows the WAI-ARIA menu pattern: focus moves into the
 * menu, arrows/Home/End move between items, Escape closes.
 */
export function CopyMenu({ position, items, label, onSelect, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(position);
  const [shown, setShown] = useState(false);

  // Keep the menu inside the viewport.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const margin = 8;
    setPos({
      x: Math.max(margin, Math.min(position.x, window.innerWidth - width - margin)),
      y: Math.max(margin, Math.min(position.y, window.innerHeight - height - margin)),
    });
    el.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, [position]);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose('dismiss');
    };
    // Close when the user scrolls. Listening to wheel/touch rather than
    // `scroll` ignores smooth scrolling still settling from the click that
    // opened the menu.
    const onUserScroll = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) onClose('dismiss');
    };
    const onResize = () => onClose('dismiss');
    document.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('wheel', onUserScroll, { passive: true });
    window.addEventListener('touchmove', onUserScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('wheel', onUserScroll);
      window.removeEventListener('touchmove', onUserScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [onClose]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const focus = (i: number) => buttons[(i + buttons.length) % buttons.length]?.focus();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focus(index + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focus(index - 1);
        break;
      case 'Home':
        e.preventDefault();
        focus(0);
        break;
      case 'End':
        e.preventDefault();
        focus(buttons.length - 1);
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        onClose('dismiss');
        break;
      case 'Tab':
        e.preventDefault();
        onClose('dismiss');
        break;
    }
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      className={styles.menu}
      data-shown={shown}
      style={{ left: pos.x, top: pos.y }}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          tabIndex={-1}
          className={styles.item}
          data-separated={item.separated || undefined}
          onClick={() => {
            onSelect(item.id);
            onClose('select');
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
