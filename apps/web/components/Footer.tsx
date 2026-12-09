import { brand, meta } from '@/lib/generated/packages';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`page ${styles.inner}`}>
        <p>
          {brand.displayName} {brand.version} · ISC license
        </p>
        <p>
          Geometry derived from{' '}
          <a href="https://lucide.dev" target="_blank" rel="noreferrer">
            Lucide
          </a>{' '}
          {meta.source.lucide} (ISC), redrawn with a 1.25 stroke and duotone fills.
        </p>
      </div>
    </footer>
  );
}
