import type { SvelteComponent } from 'svelte';
import type { IconData, IconOptions } from './generated/core.js';

export type { IconData, IconOptions };

export interface IconProps extends IconOptions {
  class?: string;
  [attribute: string]: unknown;
}

/** Renders any icon from its data: `<Icon icon={ChefHat} />`. */
export declare class Icon extends SvelteComponent<IconProps & { icon: IconData }> {}

/** The type of every generated icon component. */
export declare class IconComponent extends SvelteComponent<IconProps> {}

export * from './generated/icons.js';
