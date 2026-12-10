import Link from 'next/link';
import type { ReactNode } from 'react';
import { docHref, neighbours } from '@/lib/docs/nav';
import { DocsSidebar } from './DocsSidebar';
import { Toc } from './Toc';
import { UiIcon } from '../UiIcon';
import styles from './Docs.module.css';

export type DocSection = { id: string; title: string; body: ReactNode };
export type Doc = { slug: string; title: string; description: string; lede: ReactNode; sections: DocSection[] };

/** Three columns, like a docs site: guide nav, the page, and "On this page". */
export function DocPage({ doc }: { doc: Doc }) {
  const { prev, next } = neighbours(doc.slug);
  return (
    <div className={styles.layout}>
      <DocsSidebar />
      <article className={styles.article} aria-labelledby="doc-title">
        <header className={styles.head}>
          <h1 id="doc-title" className={styles.title}>
            {doc.title}
          </h1>
          <div className={styles.lede}>{doc.lede}</div>
        </header>
        {doc.sections.map((s) => (
          <section key={s.id} className={styles.section} aria-labelledby={s.id}>
            <h2 id={s.id} className={styles.h2}>
              <a href={`#${s.id}`} className={styles.anchor}>
                {s.title}
              </a>
            </h2>
            <div className={styles.prose}>{s.body}</div>
          </section>
        ))}
        <nav aria-label="Previous and next pages" className={styles.pager}>
          {prev ? (
            <Link
              href={docHref(prev.slug)}
              className={styles.pagerLink}
              rel="prev"
              aria-label={`Previous: ${prev.title}`}
            >
              <UiIcon name="ArrowLeft" size={18} className={styles.pagerArrow} aria-hidden="true" />
              <span className={styles.pagerText}>{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={docHref(next.slug)}
              className={`${styles.pagerLink} ${styles.pagerNext}`}
              rel="next"
              aria-label={`Next: ${next.title}`}
            >
              <span className={styles.pagerText}>{next.title}</span>
              <UiIcon name="ArrowRight" size={18} className={styles.pagerArrow} aria-hidden="true" />
            </Link>
          )}
        </nav>
      </article>
      <aside className={styles.aside}>
        <Toc items={doc.sections.map(({ id, title }) => ({ id, title }))} />
      </aside>
    </div>
  );
}

/** Live icons on a card, with an optional caption. */
export function Preview({
  children,
  caption,
  className = '',
}: {
  children: ReactNode;
  caption?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={`${styles.preview} ${className}`}>
      <div className={styles.previewStage}>{children}</div>
      {caption && <figcaption className={styles.previewCaption}>{caption}</figcaption>}
    </figure>
  );
}

/** A tinted aside for tips. */
export function Tip({ children }: { children: ReactNode }) {
  return (
    <aside className={styles.tip}>
      <strong>Tip</strong>
      <div>{children}</div>
    </aside>
  );
}
