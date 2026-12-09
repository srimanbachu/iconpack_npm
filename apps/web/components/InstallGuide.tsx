'use client';

import { useState } from 'react';
import { brand, Icon, icons, meta } from '@/lib/generated/packages';
import { FRAMEWORKS, PROPS, USAGE, installCommand, type Framework } from '@/lib/install';
import { CodeBlock } from './CodeBlock';
import { Segmented } from './Segmented';
import styles from './InstallGuide.module.css';

const EXAMPLES = [icons.Coffee, icons.Leaf, icons.AlarmClock, icons.Apple, icons.CloudSun, icons.Snowflake];

export function InstallGuide() {
  const [fw, setFw] = useState<Framework>('react');
  const usage = USAGE[fw];

  return (
    <article className={styles.guide}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Guide</h1>
        <p className={styles.lede}>
          One package per framework. Each ships all {meta.count.toLocaleString('en-US')} icons and bundles only the
          ones you import.
        </p>
      </header>

      <section className={styles.section} aria-labelledby="install-heading">
        <h2 id="install-heading" className={styles.heading}>
          Install
        </h2>
        <Segmented label="Framework" options={FRAMEWORKS} value={fw} onChange={setFw} />
        <div className={styles.steps}>
          <div className={styles.step}>
            <h3 className={styles.stepTitle}>1. Add the package</h3>
            <CodeBlock code={installCommand(fw)} label="install command" />
          </div>
          <div className={styles.step}>
            <h3 className={styles.stepTitle}>
              2. Use an icon <span className={styles.file}>{usage.file}</span>
            </h3>
            <CodeBlock code={usage.code} label={`${FRAMEWORKS.find((f) => f.id === fw)!.label} example`} />
            <p className={styles.note}>{usage.note}</p>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="colour-heading">
        <h2 id="colour-heading" className={styles.heading}>
          Colours
        </h2>
        <p className={styles.text}>
          Every icon is coloured for what it shows: a cup is light brown, a leaf green, an alarm red. Icons with several
          parts get several colours, like an apple with a brown stem. Pass <code>color</code> to draw any icon in one
          colour; <code>color=&quot;currentColor&quot;</code> follows the surrounding text.
        </p>
        <div className={styles.compare}>
          <figure className={styles.sample}>
            <div className={styles.sampleIcons}>
              {EXAMPLES.map((data) => (
                <Icon key={data.name} icon={data} size={32} />
              ))}
            </div>
            <figcaption>Default</figcaption>
          </figure>
          <figure className={styles.sample}>
            <div className={styles.sampleIcons}>
              {EXAMPLES.map((data) => (
                <Icon key={data.name} icon={data} size={32} color="currentColor" />
              ))}
            </div>
            <figcaption>
              <code>color=&quot;currentColor&quot;</code>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="props-heading">
        <h2 id="props-heading" className={styles.heading}>
          Props
        </h2>
        <p className={styles.note}>
          The same options work in every package{fw === 'angular' ? ` (as inputs on <${brand.angularSelector}>)` : ''}.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Prop</th>
                <th scope="col">Type</th>
                <th scope="col">Default</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {PROPS.map((p) => (
                <tr key={p.name}>
                  <th scope="row">
                    <code>{p.name}</code>
                  </th>
                  <td>
                    <code>{p.type}</code>
                  </td>
                  <td>
                    <code>{p.fallback}</code>
                  </td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="credits-heading">
        <h2 id="credits-heading" className={styles.heading}>
          Credits
        </h2>
        <p className={styles.text}>
          {brand.displayName} {brand.version} is ISC licensed. Geometry is derived from{' '}
          <a href="https://lucide.dev" target="_blank" rel="noreferrer">
            Lucide
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>{' '}
          {meta.source.lucide} (ISC), redrawn with a {brand.defaults.strokeWidth} stroke, duotone fills and character
          colours.
        </p>
      </section>
    </article>
  );
}
