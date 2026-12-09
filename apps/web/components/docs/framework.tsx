'use client';

import { useSyncExternalStore } from 'react';
import { FRAMEWORKS, type Framework } from '@/lib/install';
import { CodeBlock } from '../CodeBlock';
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

export function FrameworkSelect() {
  const [fw, setFw] = useFramework();
  return (
    <label className={styles.framework}>
      <span className="visually-hidden">Framework</span>
      <select value={fw} onChange={(e) => setFw(e.target.value as Framework)}>
        {FRAMEWORKS.map((f) => (
          <option key={f.id} value={f.id}>
            {f.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** A code sample in the reader's framework. Snippets are built on the server. */
export function FrameworkCode({ snippets, label }: { snippets: Record<Framework, string>; label: string }) {
  const [fw] = useFramework();
  const name = FRAMEWORKS.find((f) => f.id === fw)!.label;
  return (
    <div className={styles.example}>
      <span className={styles.exampleLabel}>{name}</span>
      <CodeBlock code={snippets[fw]} label={`${name} ${label}`} />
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
