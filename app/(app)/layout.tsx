'use client';

import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

interface AppLayoutProps {
  children: React.ReactNode;
}

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div
      vaul-drawer-wrapper="true"
      className="relative flex flex-col bg-background isolate bg-gray-100"
    >
      <div className="flex flex-col min-h-screen">
        <SiteHeader />
        <main className="flex flex-1 justify-center">{children}</main>
        <SiteFooter />
      </div>
    </div>
  );
}
