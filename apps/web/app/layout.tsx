import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { brand, meta } from '@/lib/generated/packages';
import { THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

export const metadata: Metadata = {
  title: `${brand.displayName} - ${meta.count.toLocaleString('en-US')} colourful line icons`,
  description: `${meta.count.toLocaleString('en-US')} line icons with a soft duotone body and colours that suit what they depict, for React, Vue, Svelte, Angular and plain SVG.`,
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f4f2' },
    { media: '(prefers-color-scheme: dark)', color: '#1c1d21' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The inline script sets data-theme from the saved choice (or the system
    // preference) before the first paint, so there is no theme flash.
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
