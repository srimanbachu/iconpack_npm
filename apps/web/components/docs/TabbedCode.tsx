'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import type { Framework } from '@/lib/install';
import { copyText } from '@/lib/browser';
import { UiIcon } from '../UiIcon';
import { useToast } from '../Toast';
import { useFramework } from './framework';
import styles from './Code.module.css';

export type Pane = { id: Framework | 'single'; label: string; lang: string; code: string; html: string };

/**
 * A code card. With several panes it shows one tab per framework; the tabs
 * share the guide's framework setting, so every block on every page follows
 * one choice.
 */
export function TabbedCode({ panes, label }: { panes: Pane[]; label: string }) {
  const [fw, setFw] = useFramework();
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabbed = panes.length > 1;
  const current = panes.find((p) => p.id === fw) ?? panes[0];

  const copy = async () => {
    const ok = await copyText(current.code);
    toast(ok ? `Copied ${tabbed ? current.label + ' ' : ''}${label}` : 'Copy failed - select the text and copy it manually', ok ? 'success' : 'error');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? panes.length - 1 : (i + step + panes.length) % panes.length;
    if (!step && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    setFw(panes[to].id as Framework);
    tabs.current[to]?.focus();
  };

  return (
    <div className={styles.card}>
      <div className={styles.bar}>
        {tabbed ? (
          <div role="tablist" aria-label={`${label} by framework`} className={styles.tabs}>
            {panes.map((p, i) => {
              const selected = p.id === current.id;
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  className={styles.tab}
                  onClick={() => setFw(p.id as Framework)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        ) : (
          <span />
        )}
        <div className={styles.tools}>
          <span className={styles.lang}>{current.lang}</span>
          <button type="button" className={`btn btn-ghost btn-icon ${styles.copy}`} onClick={copy} aria-label={`Copy ${label}`}>
            <UiIcon name={copied ? 'Check' : 'Copy'} size={16} />
          </button>
        </div>
      </div>
      <pre
        className={styles.pre}
        tabIndex={0}
        role={tabbed ? 'tabpanel' : undefined}
        aria-label={tabbed ? `${current.label} ${label}` : label}
        dangerouslySetInnerHTML={{ __html: current.html }}
      />
    </div>
  );
}
