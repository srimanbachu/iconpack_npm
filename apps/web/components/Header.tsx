import Link from 'next/link';
import { brand } from '@/lib/generated/packages';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import styles from './Header.module.css';

const LINKS = [
  { id: 'icons', href: '/', label: 'Icons' },
  { id: 'guide', href: '/guide', label: 'Guide' },
] as const;

export function Header({ current }: { current: (typeof LINKS)[number]['id'] }) {
  return (
    <header className={styles.header}>
      <div className={`page ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label={`${brand.displayName} home`}>
          <Logo height={24} />
          <span className={styles.brandSuffix}>icons</span>
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          {LINKS.map((l) => (
            <Link key={l.id} href={l.href} className={styles.link} aria-current={l.id === current ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
