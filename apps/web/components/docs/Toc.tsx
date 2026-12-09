'use client';

import { useEffect, useState } from 'react';
import styles from './Docs.module.css';

/** "On this page": the page's sections, with the one being read highlighted. */
export function Toc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const onScroll = () => {
      // The last heading above the top third of the viewport is the one being read.
      const line = window.innerHeight / 3;
      let current = els[0]?.id ?? '';
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      // At the very bottom, the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = els.at(-1)?.id ?? current;
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [items]);

  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className={styles.toc}>
      <h2 className={styles.tocTitle}>On this page</h2>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className={styles.tocLink} aria-current={active === i.id ? 'location' : undefined}>
              {i.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
