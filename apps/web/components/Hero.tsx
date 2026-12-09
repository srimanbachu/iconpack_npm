'use client';

import { useState } from 'react';
import { brand, meta } from '@/lib/generated/packages';
import { FRAMEWORKS, installCommand, type Framework } from '@/lib/install';
import { CodeBlock } from './CodeBlock';
import { Segmented } from './Segmented';
import { UiIcon } from './UiIcon';
import styles from './Hero.module.css';

// A few icons that show the duotone body next to pure line work.
const SHOWCASE = ['ChefHat', 'Snowflake', 'Camera', 'Heart', 'House', 'Cloud', 'Leaf', 'Bell', 'MapPin', 'Rocket', 'Coffee', 'Flame'];

export function Hero() {
  const [fw, setFw] = useState<Framework>('react');
  const count = new Intl.NumberFormat('en-US').format(meta.count);

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.copy}>
        <h1 id="hero-heading" className={styles.title}>
          Line icons with a soft duotone body.
        </h1>
        <p className={styles.lede}>
          {count} icons on a 24px grid with a 1.25 stroke. Closed shapes carry a tinted fill that follows your colour.
          Ready for React, Vue, Svelte, Angular and plain SVG.
        </p>
        <div className={styles.install}>
          <Segmented label="Framework" options={FRAMEWORKS} value={fw} onChange={setFw} />
          <CodeBlock code={installCommand(fw)} label="install command" />
        </div>
      </div>
      <ul className={styles.showcase} aria-label={`Sample icons from ${brand.displayName}`}>
        {SHOWCASE.map((name, i) => (
          <li key={name} className={styles.tile} data-accent={i % 5 === 1 || undefined}>
            <UiIcon name={name} size={32} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  );
}
