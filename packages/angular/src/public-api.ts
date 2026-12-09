export { IconComponent } from './icon.component';
export * from './generated/aliases';
export type { IconData, IconElement, IconOptions } from './generated/core';
export { toSvg } from './generated/core';
// Icon data (ChefHat, Snowflake, ...) comes straight from the core package
// so geometry is shared and tree-shaken per icon.
export * from './generated/icons';
