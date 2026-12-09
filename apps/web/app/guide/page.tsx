import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { InstallGuide } from '@/components/InstallGuide';
import { ToastProvider } from '@/components/Toast';
import { brand } from '@/lib/generated/packages';

export const metadata: Metadata = {
  title: `Guide - ${brand.displayName}`,
  description: `Install ${brand.displayName} for React, Vue, Svelte, Angular or plain SVG.`,
};

export default function GuidePage() {
  return (
    <ToastProvider>
      <a href="#guide" className="skip-link">
        Skip to content
      </a>
      <Header current="guide" />
      <main id="guide" className="page">
        <InstallGuide />
      </main>
    </ToastProvider>
  );
}
