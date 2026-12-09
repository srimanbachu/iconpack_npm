'use client';

import { useId, type CSSProperties } from 'react';
import { DEFAULT_SETTINGS, type IconSettings } from '@/lib/snippets';
import { UiIcon } from '../UiIcon';
import styles from './Controls.module.css';

const SWATCHES = [
  { value: 'currentColor', label: 'Text colour' },
  { value: '#82CBDF', label: 'Sky' },
  { value: '#A4A4A4', label: 'Stone' },
];

interface Props {
  settings: IconSettings;
  onChange: (next: IconSettings) => void;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <div className={styles.fieldHead}>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className={styles.value}>
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        className={styles.range}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Controls({ settings, onChange }: Props) {
  const set = <K extends keyof IconSettings>(key: K, value: IconSettings[K]) => onChange({ ...settings, [key]: value });
  const isCustomColor = !SWATCHES.some((s) => s.value === settings.color);
  const isDefault = (Object.keys(DEFAULT_SETTINGS) as (keyof IconSettings)[]).every(
    (k) => settings[k] === DEFAULT_SETTINGS[k],
  );

  return (
    <section className={styles.controls} aria-labelledby="customize-heading">
      <div className={styles.head}>
        <h2 id="customize-heading" className={styles.heading}>
          Customize
        </h2>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onChange(DEFAULT_SETTINGS)}
          disabled={isDefault}
          aria-label="Reset to defaults"
          title="Reset to defaults"
        >
          <UiIcon name="RotateCcw" size={16} />
          Reset
        </button>
      </div>

      <fieldset className={styles.field}>
        <legend className={styles.fieldHead}>
          <span>Color</span>
          <span className={styles.value}>{settings.color === 'currentColor' ? 'currentColor' : settings.color}</span>
        </legend>
        <div className={styles.swatches}>
          {SWATCHES.map((s) => (
            <label key={s.value} className={styles.swatch} title={s.label}>
              <input
                type="radio"
                name="icon-color"
                className="visually-hidden"
                checked={settings.color === s.value}
                onChange={() => set('color', s.value)}
              />
              <span
                className={styles.chip}
                style={{ background: s.value === 'currentColor' ? 'var(--text)' : s.value }}
                aria-hidden="true"
              />
              <span className="visually-hidden">{s.label}</span>
            </label>
          ))}
          <label className={styles.swatch} title="Custom colour">
            <input
              type="color"
              className={styles.picker}
              value={isCustomColor ? settings.color : '#82cbdf'}
              onChange={(e) => set('color', e.target.value.toUpperCase())}
              aria-label="Custom colour"
              data-active={isCustomColor || undefined}
            />
          </label>
        </div>
      </fieldset>

      <Slider
        label="Size"
        value={settings.size}
        min={16}
        max={48}
        step={2}
        format={(v) => `${v}px`}
        onChange={(v) => set('size', v)}
      />
      <Slider
        label="Stroke width"
        value={settings.strokeWidth}
        min={0.75}
        max={2.5}
        step={0.25}
        format={(v) => v.toFixed(2)}
        onChange={(v) => set('strokeWidth', v)}
      />
      <Slider
        label="Duotone fill"
        value={settings.fillOpacity}
        min={0}
        max={1}
        step={0.02}
        format={(v) => (v === 0 ? 'Off' : `${Math.round(v * 100)}%`)}
        onChange={(v) => set('fillOpacity', v)}
      />
    </section>
  );
}
