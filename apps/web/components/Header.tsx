import { brand } from '@/lib/generated/packages';
import { UiIcon } from './UiIcon';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`page ${styles.inner}`}>
        <a href="#top" className={styles.brand}>
          <UiIcon name="ChefHat" size={22} className={styles.mark} />
          <span>{brand.displayName}</span>
          <span className={styles.version}>v{brand.version}</span>
        </a>
        <nav aria-label="Main" className={styles.nav}>
          <a href="#icons">Icons</a>
          <a href="#install">Install</a>
          <a href={`https://www.npmjs.com/package/${brand.packages.react}`} target="_blank" rel="noreferrer">
            npm
            <UiIcon name="ArrowUpRight" size={14} />
            <span className="visually-hidden">(opens in a new tab)</span>
          </a>
          {brand.repository && (
            <a href={brand.repository} target="_blank" rel="noreferrer">
              Source
              <UiIcon name="ArrowUpRight" size={14} />
              <span className="visually-hidden">(opens in a new tab)</span>
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
