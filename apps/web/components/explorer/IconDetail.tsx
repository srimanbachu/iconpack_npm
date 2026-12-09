'use client';

import { useRef, useState } from 'react';
import type { CatalogEntry } from '@/lib/catalog';
import { Icon } from '@/lib/generated/packages';
import { importLine, snippet, type IconSettings, type SnippetKind } from '@/lib/snippets';
import { CodeBlock } from '../CodeBlock';
import { UiIcon } from '../UiIcon';
import styles from './IconDetail.module.css';

const FRAMEWORKS: { kind: SnippetKind; label: string }[] = [
  { kind: 'jsx', label: 'React' },
  { kind: 'vue', label: 'Vue' },
  { kind: 'svelte', label: 'Svelte' },
  { kind: 'angular', label: 'Angular' },
  { kind: 'svg', label: 'SVG' },
];

const STRIP_SIZES = [16, 20, 24, 32, 48];

interface Props {
  entry: CatalogEntry;
  settings: IconSettings;
  onClose: () => void;
  onCopy: (kind: SnippetKind) => void;
  onDownload: (format: 'svg' | 'png') => void;
  onOpenMenu: (anchor: HTMLElement) => void;
}

export function IconDetail({ entry, settings, onClose, onCopy, onDownload, onOpenMenu }: Props) {
  const [framework, setFramework] = useState<SnippetKind>('jsx');
  const menuButton = useRef<HTMLButtonElement>(null);
  const iconProps = {
    color: settings.color,
    strokeWidth: settings.strokeWidth,
    fillOpacity: settings.fillOpacity,
  };
  const usage = snippet(framework, entry.data, entry.component, settings);
  const imp = importLine(framework, entry.component);
  const code = imp ? `${imp}\n\n${usage}` : usage;
  const frameworkLabel = FRAMEWORKS.find((f) => f.kind === framework)!.label;

  return (
    <div className={styles.detail}>
      <div className={styles.head}>
        <div className={styles.titles}>
          <h2 id="detail-heading" className={styles.name}>
            {entry.name}
          </h2>
          <code className={styles.component}>{entry.component}</code>
        </div>
        <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close icon details">
          <UiIcon name="X" />
        </button>
      </div>

      <div className={styles.stage} style={{ color: settings.color === 'currentColor' ? undefined : settings.color }}>
        <Icon icon={entry.data} {...iconProps} size={112} role="img" aria-label={`${entry.name} preview`} />
      </div>
      <div className={styles.strip} aria-label="Rendered sizes" role="group">
        {STRIP_SIZES.map((size) => (
          <div key={size} className={styles.stripItem}>
            <Icon icon={entry.data} {...iconProps} size={size} />
            <span>{size}</span>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button type="button" className="btn btn-primary" onClick={() => onCopy('svg')}>
          <UiIcon name="Copy" size={16} />
          Copy SVG
        </button>
        <button
          ref={menuButton}
          type="button"
          className="btn"
          aria-haspopup="menu"
          onClick={() => menuButton.current && onOpenMenu(menuButton.current)}
        >
          Copy as…
          <UiIcon name="ChevronDown" size={16} />
        </button>
      </div>
      <div className={styles.downloads}>
        <span className={styles.downloadsLabel}>Download</span>
        <button type="button" className="btn btn-ghost" onClick={() => onDownload('svg')}>
          <UiIcon name="Download" size={16} />
          SVG
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => onDownload('png')}>
          <UiIcon name="Download" size={16} />
          PNG {settings.size * 4}px
        </button>
      </div>

      <div className={styles.code}>
        <div className={styles.tabs} role="radiogroup" aria-label="Code for">
          {FRAMEWORKS.map((f) => (
            <label key={f.kind} className={styles.tab}>
              <input
                type="radio"
                name="detail-framework"
                className="visually-hidden"
                checked={framework === f.kind}
                onChange={() => setFramework(f.kind)}
              />
              {f.label}
            </label>
          ))}
        </div>
        <CodeBlock code={code} label={`${frameworkLabel} code`} compact />
      </div>

      {(entry.tags.length > 0 || entry.aliases.length > 0 || entry.custom) && (
        <dl className={styles.meta}>
          {entry.custom && (
            <>
              <dt>Design</dt>
              <dd>Hand-tuned override</dd>
            </>
          )}
          {entry.tags.length > 0 && (
            <>
              <dt>Tags</dt>
              <dd>{entry.tags.join(', ')}</dd>
            </>
          )}
          {entry.aliases.length > 0 && (
            <>
              <dt>Also exported as</dt>
              <dd>{entry.aliases.join(', ')}</dd>
            </>
          )}
        </dl>
      )}
    </div>
  );
}
