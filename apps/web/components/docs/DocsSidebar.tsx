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
          <ul className={styles.groupList}>
            {group.items.map((item, i) => {
              const href = docHref(item.slug);
              const active = path === href;
              // The framework picker lives under the framework group's first
              // page and only comes out while that page is open.
              const picker = group.framework && i === 0;
              return (
                <li key={item.slug} className={picker ? styles.withPicker : undefined}>
                  <Link href={href} className={styles.navLink} aria-current={active ? 'page' : undefined}>
                    {item.title}
                  </Link>
                  {picker && (
                    <div className={styles.pickerReveal} data-open={active || undefined} inert={!active}>
                      <div className={styles.pickerClip}>
                        <div className={styles.pickerPad}>
                          <FrameworkSelect />
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
