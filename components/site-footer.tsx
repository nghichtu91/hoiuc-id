import Link from 'next/link';
import { siteConfig } from '@/config/site';

export function SiteFooter() {
  return (
    <footer className="border-t border-border flex max-h-24">
      <div className="container flex flex-col items-center justify-between gap-1 md:gap-2.5 py-3 md:py-4 md:flex-row">
        <div className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
          &copy;
          {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </div>
        <div className="inline-flex gap-1 items-center text-sm">
          <span className="text-muted-foreground">A project by</span>{' '}
          <Link
            className="font-medium text-foreground hover:underline hover:underline-offset-2"
            href="#"
            target="_blank"
          >
            {siteConfig?.projectBy ?? siteConfig.name}
          </Link>
        </div>
      </div>
    </footer>
  );
}
