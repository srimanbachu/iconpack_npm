import { brand } from '@/lib/generated/packages';
import { UiIcon } from './UiIcon';
import styles from './Credit.module.css';

/** "github.com/owner/repo" -> ["owner", "repo"] */
const [owner, repo] = brand.repository.replace(/^https?:\/\/github\.com\//, '').split('/');

/**
 * Who made the set, and where its source lives: the repo is shown as a
 * soft card (owner / repo) rather than a bare URL.
 */
export function Credit({ compact = false }: { compact?: boolean }) {
  return (
    <div className={styles.credit} data-compact={compact || undefined}>
      <p className={styles.by}>
        Made by <strong>{brand.author}</strong>
      </p>
      <a className={styles.repo} href={brand.repository} target="_blank" rel="noreferrer">
        <UiIcon name="GitBranch" size={16} className={styles.icon} />
        <span className={styles.repoText}>
          <span className={styles.repoName}>
            {owner}
            <span className={styles.slash}>/</span>
            {repo}
          </span>
          <span className={styles.repoHint}>
            Source on GitHub<span className="visually-hidden"> (opens in a new tab)</span>
          </span>
        </span>
      </a>
    </div>
  );
}
