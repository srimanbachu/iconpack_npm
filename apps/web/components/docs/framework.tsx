'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { FRAMEWORKS, type Framework } from '@/lib/install';
import { UiIcon } from '../UiIcon';
import styles from './Docs.module.css';

const KEY = 'guide-framework';
const EVENT = 'guide-framework-change';
const isFramework = (v: unknown): v is Framework => FRAMEWORKS.some((f) => f.id === v);

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function read(): Framework {
  try {
    const v = localStorage.getItem(KEY);
    if (isFramework(v)) return v;
  } catch {}
  return 'react';
}

/** The framework the reader picked; remembered across pages and visits. */
export function useFramework(): [Framework, (fw: Framework) => void] {
  const fw = useSyncExternalStore(subscribe, read, () => 'react' as Framework);
  const set = (next: Framework) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };
  return [fw, set];
}

/**
 * The framework picker: a pill button whose options open in place, just
 * below it, instead of the browser's floating select menu.
 */
export function FrameworkSelect() {
  const [fw, setFw] = useFramework();
  const [open, setOpen] = useState(false);
  const listId = useId();
  const current = FRAMEWORKS.find((f) => f.id === fw)!;

  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const options = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);

  // Opening moves focus to the current option, like a native select.
  useEffect(() => {
    if (open) options().find((o) => o.getAttribute('aria-selected') === 'true')?.focus({ preventScroll: true });
  }, [open]);

  // A click anywhere else closes it.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const choose = (next: Framework) => {
    setFw(next);
    close();
  };

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const list = options();
    const i = list.indexOf(document.activeElement as HTMLElement);
    const move = (to: number) => list[(to + list.length) % list.length]?.focus();
    switch (e.key) {
      case 'ArrowDown':
        move(i + 1);
        break;
      case 'ArrowUp':
        move(i - 1);
        break;
      case 'Home':
        move(0);
        break;
      case 'End':
        move(list.length - 1);
        break;
      case 'Enter':
      case ' ':
        if (i >= 0) choose(FRAMEWORKS[i].id);
        break;
      case 'Escape':
        close();
        break;
      case 'Tab':
        close(false);
        return;
      default:
        return;
    }
    e.preventDefault();
  };

  return (
    <div ref={rootRef} className={styles.framework} data-open={open || undefined}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.frameworkButton}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="visually-hidden">Framework: </span>
        {current.label}
        <UiIcon name="ChevronDown" size={16} className={styles.frameworkChevron} aria-hidden="true" />
      </button>
      <div className={styles.frameworkPanel} inert={!open}>
        <div className={styles.frameworkClip}>
          <ul
            ref={listRef}
            role="listbox"
            id={listId}
            aria-label="Framework"
            className={styles.frameworkList}
            onKeyDown={onListKey}
          >
            {FRAMEWORKS.map((f) => (
              <li
                key={f.id}
                role="option"
                aria-selected={f.id === fw}
                tabIndex={-1}
                className={styles.frameworkOption}
                onClick={() => choose(f.id)}
              >
                {f.label}
                {f.id === fw && <UiIcon name="Check" size={16} aria-hidden="true" />}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Text that names the reader's framework (or its package). */
export function FrameworkName({ pkg = false }: { pkg?: boolean }) {
  const [fw] = useFramework();
  const f = FRAMEWORKS.find((x) => x.id === fw)!;
  return pkg ? <code>{f.pkg}</code> : <>{f.label}</>;
}

/** A short note for the reader's framework. */
export function FrameworkNoteText({ notes }: { notes: Record<Framework, string> }) {
  const [fw] = useFramework();
  return <p>{notes[fw]}</p>;
}
