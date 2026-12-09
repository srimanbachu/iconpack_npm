'use client';

import { useState } from 'react';
import { brand } from '@/lib/generated/packages';
import { FRAMEWORKS, PROPS, USAGE, installCommand, type Framework } from '@/lib/install';
import { CodeBlock } from './CodeBlock';
import { Segmented } from './Segmented';
import styles from './InstallGuide.module.css';

export function InstallGuide() {
  const [fw, setFw] = useState<Framework>('react');
  const usage = USAGE[fw];

  return (
    <section id="install" className={styles.section} aria-labelledby="install-heading">
      <div className={styles.intro}>
        <h2 id="install-heading" className={styles.heading}>
          Install
        </h2>
        <p className={styles.lede}>One package per framework. Each ships every icon and only bundles what you import.</p>
      </div>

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

      <div className={styles.props}>
        <h3 className={styles.stepTitle}>Props</h3>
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
      </div>
    </section>
  );
}
