import { createElement, forwardRef, type ForwardRefExoticComponent, type RefAttributes, type SVGProps } from 'react';
import { resolveIcon, type IconData, type IconOptions } from './generated/core.js';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | keyof IconOptions>, IconOptions {}

export type IconComponent = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

const hasAccessibleName = (props: Record<string, unknown>) =>
  Object.keys(props).some((k) => k === 'aria-label' || k === 'aria-labelledby' || k === 'title' || k === 'role');

/**
 * Render any icon from its data.
 *
 * @example <Icon icon={ChefHat} size={20} />
 */
export const Icon = forwardRef<SVGSVGElement, IconProps & { icon: IconData }>(function Icon(
  { icon, size, color, strokeWidth, absoluteStrokeWidth, fillColor, fillOpacity, className, children, ...rest },
  ref,
) {
  const r = resolveIcon(icon, { size, color, strokeWidth, absoluteStrokeWidth, fillColor, fillOpacity });
  const {
    class: baseClass,
    'stroke-width': sw,
    'stroke-linecap': linecap,
    'stroke-linejoin': linejoin,
    ...svg
  } = r.svg;

  return createElement(
    'svg',
    {
      ref,
      ...svg,
      strokeWidth: sw,
      strokeLinecap: linecap,
      strokeLinejoin: linejoin,
      className: className ? `${baseClass} ${className}` : baseClass,
      ...(hasAccessibleName(rest) ? {} : { 'aria-hidden': true }),
      ...rest,
    } as SVGProps<SVGSVGElement>,
    r.fillGroup && createElement('g', r.fillGroup, ...r.fill.map(([tag, attrs]) => createElement(tag, attrs))),
    ...r.stroke.map(([tag, attrs]) => createElement(tag, attrs)),
    children,
  );
});

/** Bind icon data to a named component. Used by every generated icon. */
export function createIcon(icon: IconData, displayName: string): IconComponent {
  const Component = forwardRef<SVGSVGElement, IconProps>((props, ref) => createElement(Icon, { ...props, icon, ref }));
  Component.displayName = displayName;
  return Component;
}
