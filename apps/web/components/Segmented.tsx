'use client';

import { useId } from 'react';
import styles from './Segmented.module.css';

/** Radio-group styled as a segmented control (arrow keys move between options natively). */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <div className={styles.group} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o.id} className={styles.option}>
          <input
            type="radio"
            name={name}
            className="visually-hidden"
            checked={value === o.id}
            onChange={() => onChange(o.id)}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}
