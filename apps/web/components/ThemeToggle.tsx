'use client';

import { useLayoutEffect, useState } from 'react';
import { preferredTheme, THEME_KEY, type Theme } from '@/lib/theme';
import { UiIcon } from './UiIcon';
import styles from './ThemeToggle.module.css';

/**
 * Light/dark switch. Both icons are rendered and CSS shows the right one
 * from <html data-theme>, so server and client markup always match.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  // Read the theme the head script applied; also re-applies it after the
  // dev-only Strict Mode remount resets <html> attributes.
  useLayoutEffect(() => {
    const t = preferredTheme();
    document.documentElement.setAttribute('data-theme', t);
    setTheme(t);
  }, []);

  const toggle = () => {
    const next: Theme = (theme ?? preferredTheme()) === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    setTheme(next);
  };

  return (
    <button
      type="button"
      className={`btn btn-ghost btn-icon ${styles.toggle}`}
      onClick={toggle}
      aria-label="Dark mode"
      aria-pressed={theme === null ? undefined : theme === 'dark'}
      title="Toggle light and dark mode"
    >
      <UiIcon name="Moon" size={18} className={styles.moon} />
      <UiIcon name="Sun" size={18} className={styles.sun} />
    </button>
  );
}
