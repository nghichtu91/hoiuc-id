'use client';

import Image from 'next/image';
import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import { siteConfig } from '@/config/site';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MobileNav } from '@/components/mobile-nav';
import { MainNav } from './main-nav';

export function SiteHeader() {
  const handleLogOut = () => {
    signOut({ callbackUrl: '/auth/signIn' });
  };
  const { status } = useSession();

  return (
    <header className="sticky top-0 z-50 w-full border-b shadow bg-white">
      <div className="flex h-16 items-center px-8 container justify-between">
        <MobileNav />
        <div className="hidden md:flex items-center gap-3.5">
          <Link href="/" className="mr-10 flex items-center gap-2">
            <Image
              loading="eager"
              src="/brand/logo-default.png"
              alt={siteConfig.name}
              width={60}
              height={0}
              className="dark:hidden"
            />
            <Image
              loading="eager"
              src="/brand/logo-default.png"
              alt={siteConfig.name}
              width={60}
              height={0}
              className="hidden dark:inline-block"
            />
          </Link>
          {status === 'unauthenticated' || status === 'loading' ? (
            <></>
          ) : (
            <MainNav />
          )}
        </div>

        <div className="flex items-center gap-3 justify-end">
          <nav className="flex items-center gap-2">
            {/* <Button variant="ghost" mode="icon" size="sm" className="size-8">
              <Link
                href={siteConfig.links.github}
                target="_blank"
                rel="noreferrer"
              >
                <Icons.github className="h-4! w-4!" />
                <span className="sr-only">GitHub</span>
              </Link>
            </Button> */}
            {/* <ModeSwitcher /> */}
            {status === 'unauthenticated' || status === 'loading' ? (
              <></>
            ) : (
              <>
                <div>
                  <Avatar>
                    <AvatarFallback>CH</AvatarFallback>
                  </Avatar>
                </div>
                <button className="size-8">
                  <Link href="#" onClick={handleLogOut}>
                    <LogOut className="w-4 h-4" />
                    <span className="sr-only">Đăng xuất</span>
                  </Link>
                </button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
