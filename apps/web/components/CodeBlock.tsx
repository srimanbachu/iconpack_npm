'use client';

import { useState } from 'react';
import { copyText } from '@/lib/browser';
import { UiIcon } from './UiIcon';
import { useToast } from './Toast';
import styles from './CodeBlock.module.css';

/** Read-only code with a copy button. `label` names it for screen readers and the toast. */
export function CodeBlock({ code, label, compact = false }: { code: string; label: string; compact?: boolean }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const ok = await copyText(code);
    toast(ok ? `Copied ${label}` : 'Copy failed - select the text and copy it manually', ok ? 'success' : 'error');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className={styles.block} data-compact={compact || undefined}>
      <pre className={styles.pre} tabIndex={0} aria-label={label}>
        <code>{code}</code>
      </pre>
      <button type="button" className={`btn btn-ghost btn-icon ${styles.copy}`} onClick={copy} aria-label={`Copy ${label}`}>
        <UiIcon name={copied ? 'Check' : 'Copy'} size={16} />
      </button>
    </div>
  );
}
