'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DOC_GROUPS, docHref } from '@/lib/docs/nav';
import { FrameworkSelect } from './framework';
import styles from './Docs.module.css';

export function DocsSidebar() {
  const path = usePathname();
  return (
    <nav aria-label="Guide" className={styles.sidebar}>
      {DOC_GROUPS.map((group) => (
        <div key={group.title} className={styles.group}>
          <h2 className={styles.groupTitle}>{group.title}</h2>
          {group.framework && <FrameworkSelect />}
          <ul className={styles.groupList}>
            {group.items.map((item) => {
              const href = docHref(item.slug);
              return (
                <li key={item.slug}>
                  <Link href={href} className={styles.navLink} aria-current={path === href ? 'page' : undefined}>
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
