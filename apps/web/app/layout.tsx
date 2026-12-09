import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { brand, meta } from '@/lib/generated/packages';
import './globals.css';

export const metadata: Metadata = {
  title: `${brand.displayName} - ${meta.count.toLocaleString('en-US')} duotone line icons`,
  description: `${meta.count.toLocaleString('en-US')} line icons with a soft duotone fill, for React, Vue, Svelte, Angular and plain SVG.`,
};

export const viewport: Viewport = {
  themeColor: '#1c1d21',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
