import type { SVGProps } from 'react';
import { Icon, icons, type IconData } from '@/lib/generated/packages';

const set = icons as unknown as Record<string, IconData>;

/**
 * The site's own UI icons come from the library itself, drawn in one colour
 * (the text colour) so the interface stays quiet next to the coloured set.
 * `name` is the component name, e.g. "Search".
 */
export function UiIcon({
  name,
  size = 18,
  ...rest
}: { name: string; size?: number } & Omit<SVGProps<SVGSVGElement>, 'ref' | 'mode' | 'color'>) {
  const data = set[name];
  if (!data) throw new Error(`Unknown icon ${name}`);
  return <Icon icon={data} size={size} color="currentColor" {...rest} />;
}
