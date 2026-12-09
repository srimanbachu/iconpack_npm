import { Header } from '@/components/Header';
import { ToastProvider } from '@/components/Toast';
import { IconExplorer } from '@/components/explorer/IconExplorer';

export default function Home() {
  return (
    <ToastProvider>
      <a href="#icon-search" className="skip-link">
        Skip to icon search
      </a>
      <Header current="icons" />
      <main id="top" className="page">
        <IconExplorer />
      </main>
    </ToastProvider>
  );
}
