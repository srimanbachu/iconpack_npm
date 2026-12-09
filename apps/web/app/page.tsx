import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { InstallGuide } from '@/components/InstallGuide';
import { ToastProvider } from '@/components/Toast';
import { IconExplorer } from '@/components/explorer/IconExplorer';

export default function Home() {
  return (
    <ToastProvider>
      <a href="#icon-search" className="skip-link">
        Skip to icon search
      </a>
      <Header />
      <main id="top" className="page">
        <Hero />
        <IconExplorer />
        <InstallGuide />
      </main>
      <Footer />
    </ToastProvider>
  );
}
