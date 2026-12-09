'use client';

import { useEffect, useRef, useState } from 'react';
import { categoryById, type CatalogEntry } from '@/lib/catalog';
import { Icon } from '@/lib/generated/packages';
import { COPY_ACTIONS, STYLES, importLine, snippet, type IconStyle, type SnippetKind } from '@/lib/snippets';
import { CodeBlock } from '../CodeBlock';
import { CopyMenu, type MenuItem } from '../CopyMenu';
import { Segmented } from '../Segmented';
import { UiIcon } from '../UiIcon';
import styles from './IconDialog.module.css';

const FRAMEWORKS: { id: SnippetKind; label: string }[] = [
  { id: 'jsx', label: 'React' },
  { id: 'vue', label: 'Vue' },
  { id: 'svelte', label: 'Svelte' },
  { id: 'angular', label: 'Angular' },
  { id: 'svg', label: 'SVG' },
];

const MENU_ITEMS: MenuItem[] = COPY_ACTIONS.map((a) => ({ id: a.kind, label: a.label }));
const STRIP_SIZES = [16, 20, 24, 32, 48];

interface Props {
  entry: CatalogEntry;
  style: IconStyle;
  onStyleChange: (style: IconStyle) => void;
  onClose: () => void;
  onCopy: (kind: SnippetKind) => void;
  onDownload: (format: 'svg' | 'png') => void;
}

/**
 * Icon details in a native modal <dialog>: focus is trapped, Escape and the
 * backdrop close it, and focus returns to the card that opened it.
 */
export function IconDialog({ entry, style, onStyleChange, onClose, onCopy, onDownload }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [framework, setFramework] = useState<SnippetKind>('jsx');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const mono = style === 'mono';
  const iconProps = mono ? { color: 'currentColor' } : {};
  const usage = snippet(framework, entry.data, entry.component, style);
  const imp = importLine(framework, entry.component);
  const code = imp ? `${imp}\n\n${usage}` : usage;
  const frameworkLabel = FRAMEWORKS.find((f) => f.id === framework)!.label;
  // Each colour as its light and dark shade; the chip follows the theme.
  const { palette, dark = palette } = entry.data;
  const shades = [...new Set([0, ...entry.data.stroke.map(([, , i]) => i ?? 0)])].map((i) => ({
    light: palette[i],
    dark: dark[i] ?? palette[i],
  }));

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="dialog-heading"
      onClose={onClose}
      onClick={(e) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      {/* Focus lands on the sheet (not the close button) so no ring flashes on open. */}
      <div className={styles.sheet} tabIndex={-1} autoFocus>
        <header className={styles.head}>
          <div className={styles.titles}>
            <h2 id="dialog-heading" className={styles.name}>
              {entry.name}
            </h2>
            <code className={styles.component}>{entry.component}</code>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => ref.current?.close()}
            aria-label="Close"
          >
            <UiIcon name="X" />
          </button>
        </header>

        <div className={styles.body}>
          <div className={styles.preview}>
            <div className={styles.stage}>
              <Icon icon={entry.data} {...iconProps} size={120} role="img" aria-label={`${entry.name} preview`} />
            </div>
            <div className={styles.strip} role="group" aria-label="Rendered sizes">
              {STRIP_SIZES.map((size) => (
                <div key={size} className={styles.stripItem}>
                  <Icon icon={entry.data} {...iconProps} size={size} />
                  <span>{size}</span>
                </div>
              ))}
            </div>
            <Segmented label="Colour style" options={STYLES} value={style} onChange={onStyleChange} />
            {!mono && (
              <ul className={styles.swatches} aria-label="Colours">
                {shades.map((c) => (
                  <li key={c.light} className={styles.swatch}>
                    <span
                      className={styles.chip}
                      style={{ background: `light-dark(${c.light}, ${c.dark})` }}
                      aria-hidden="true"
                    />
                    <code title="Light shade">{c.light}</code>
                    <code title="Dark shade" className={styles.shade}>
                      {c.dark}
                    </code>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={styles.side}>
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
                aria-expanded={menu !== null}
                onClick={() => {
                  const r = menuButton.current!.getBoundingClientRect();
                  setMenu({ x: r.left, y: r.bottom + 6 });
                }}
              >
                Copy as…
                <UiIcon name="ChevronDown" size={16} />
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => onDownload('svg')}>
                <UiIcon name="Download" size={16} />
                SVG
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => onDownload('png')}>
                <UiIcon name="Download" size={16} />
                PNG
              </button>
            </div>

            <div className={styles.code}>
              <Segmented label="Code for" options={FRAMEWORKS} value={framework} onChange={setFramework} />
              <CodeBlock code={code} label={`${frameworkLabel} code`} compact />
            </div>

            <dl className={styles.meta}>
              <dt>Type</dt>
              <dd>{entry.categories.map((c) => categoryById.get(c)?.title ?? c).join(', ')}</dd>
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
              {entry.custom && (
                <>
                  <dt>Design</dt>
                  <dd>Hand-tuned override</dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </div>

      {menu && (
        <CopyMenu
          position={menu}
          items={MENU_ITEMS}
          label={`Copy ${entry.name}`}
          onSelect={(id) => onCopy(id as SnippetKind)}
          onClose={() => {
            setMenu(null);
            menuButton.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </dialog>
  );
}
