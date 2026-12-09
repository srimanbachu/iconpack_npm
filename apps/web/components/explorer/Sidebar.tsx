'use client';

import { memo } from 'react';
import { catalog, categories } from '@/lib/catalog';
import { Icon, icons, type IconData } from '@/lib/generated/packages';
import styles from './Sidebar.module.css';

const byName = new Map(catalog.map((e) => [e.name, e.data]));
const number = new Intl.NumberFormat('en-US');

function CategoryIcon({ name }: { name: string }) {
  const data = byName.get(name) ?? (icons.Shapes as IconData);
  return <Icon icon={data} size={18} color="currentColor" fillOpacity={0.2} className={styles.icon} />;
}

/** Icon types. `null` is "All icons". */
export const Sidebar = memo(function Sidebar({
  current,
  onChange,
}: {
  current: string | null;
  onChange: (category: string | null) => void;
}) {
  const items = [{ id: null, title: 'All icons', icon: 'layout-grid', count: catalog.length }, ...categories];
  return (
    <nav className={styles.sidebar} aria-label="Icon types">
      <h2 className={styles.heading}>Types</h2>
      <ul className={styles.list}>
        {items.map((c) => (
          <li key={c.id ?? 'all'}>
            <button
              type="button"
              className={styles.item}
              aria-current={c.id === current ? 'true' : undefined}
              onClick={() => onChange(c.id)}
            >
              <CategoryIcon name={c.icon} />
              <span className={styles.title}>{c.title}</span>
              <span className={styles.count}>{number.format(c.count)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.credit}>
        Drawn from{' '}
        <a href="https://lucide.dev" target="_blank" rel="noreferrer">
          Lucide
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
        , ISC.
      </p>
    </nav>
  );
});
