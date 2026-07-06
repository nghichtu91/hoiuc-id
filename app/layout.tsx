import { Suspense } from 'react';
import { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { META_THEME_COLORS, siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import { DirectionProvider } from '@/providers/direction-provider';
import { QueryProvider } from '@/providers/query-provider';
import { Toaster as Sooner, Toaster } from '@/components/ui/sonner';
import { SessionProviderWrapper } from '@/components/session-provider-wrapper';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });
export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  metadataBase: new URL(siteConfig.url),
  description: siteConfig.description,
  keywords: [],
  authors: [
    {
      name: 'nhatthanh5891@gmail.com',
      url: 'https://www.tiktok.com/@thanh.le.py',
    },
  ],
  creator: '@thanh.le.py',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  icons: {
    icon: '/favicon.ico',
  },
};
export const viewport: Viewport = {
  themeColor: META_THEME_COLORS.light,
};
interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html className="" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
            try {
              if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
              }
            } catch (_) {}
          `,
          }}
        />
      </head>
      <body
        className={cn(
          'text-base text-foreground bg-background text-base antialiased font-sans min-h-screen',
          inter.className,
        )}
        style={{ overflow: 'visible !important', marginRight: '0 !important' }}
      >
        <SessionProviderWrapper>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
            enableColorScheme
          >
            <QueryProvider>
              <DirectionProvider>
                <Suspense>
                  {children}
                  <Sooner />
                </Suspense>
              </DirectionProvider>
            </QueryProvider>
          </ThemeProvider>
          <Toaster />
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
