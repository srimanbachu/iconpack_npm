import { defineComponent, h, mergeProps, type PropType } from 'vue';
import { resolveIcon, type IconData } from './generated/core.js';

const iconProps = {
  size: { type: [Number, String] as PropType<number | string>, default: undefined },
  color: { type: String, default: undefined },
  strokeWidth: { type: [Number, String] as PropType<number | string>, default: undefined },
  absoluteStrokeWidth: { type: Boolean, default: false },
  fillColor: { type: String, default: undefined },
  fillOpacity: { type: [Number, String] as PropType<number | string>, default: undefined },
} as const;

function render(icon: IconData, props: Record<string, any>, attrs: Record<string, unknown>, children?: unknown) {
  const r = resolveIcon(icon, props);
  const labelled = 'aria-label' in attrs || 'aria-labelledby' in attrs || 'role' in attrs;
  return h(
    'svg',
    // mergeProps concatenates class/style instead of overwriting them
    mergeProps({ ...r.svg, ...(labelled ? {} : { 'aria-hidden': 'true' }) }, attrs),
    [
      r.fillGroup ? h('g', r.fillGroup, r.fill.map(([tag, a]) => h(tag, a))) : null,
      ...r.stroke.map(([tag, a]) => h(tag, a)),
      children as any,
    ],
  );
}

/**
 * Render any icon from its data.
 *
 * @example <Icon :icon="ChefHat" :size="20" />
 */
export const Icon = defineComponent({
  name: 'Icon',
  inheritAttrs: false,
  props: { ...iconProps, icon: { type: Object as PropType<IconData>, required: true } },
  setup(props, { attrs, slots }) {
    return () => render(props.icon, props, attrs, slots.default?.());
  },
});

function defineIcon(icon: IconData, name: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: iconProps,
    setup(props, { attrs, slots }) {
      return () => render(icon, props, attrs, slots.default?.());
    },
  });
}

/** The type of every generated icon component. */
// An interface (unlike a type alias) is always emitted by name in .d.ts files.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IconComponent extends ReturnType<typeof defineIcon> {}

/**
 * Bind icon data to a named component. Used by every generated icon.
 * The explicit return type keeps each icon's .d.ts to a one-line reference
 * instead of Vue's fully expanded component type.
 */
export function createIcon(icon: IconData, name: string): IconComponent {
  return defineIcon(icon, name);
}
