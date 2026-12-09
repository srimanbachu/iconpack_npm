import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocPage } from '@/components/docs/DocPage';
import { Header } from '@/components/Header';
import { ToastProvider } from '@/components/Toast';
import { DOCS, docBySlug } from '@/lib/docs/pages';
import { brand } from '@/lib/generated/packages';

type Params = { slug?: string[] };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return DOCS.map((d) => ({ slug: d.slug ? [d.slug] : [] }));
}

const find = (slug?: string[]) => docBySlug(slug?.join('/') ?? '');

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const doc = find((await params).slug);
  if (!doc) return {};
  return { title: `${doc.title} - ${brand.displayName} guide`, description: doc.description };
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const doc = find((await params).slug);
  if (!doc) notFound();
  return (
    <ToastProvider>
      <a href="#doc-title" className="skip-link">
        Skip to content
      </a>
      <Header current="guide" />
      <main id="guide" className="page">
        <DocPage doc={doc} />
      </main>
    </ToastProvider>
  );
}
