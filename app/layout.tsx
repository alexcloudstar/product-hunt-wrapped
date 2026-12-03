import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import { Sora } from 'next/font/google';

import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_OPEN_GRAPH_BASE,
  SITE_ROOT_TITLE,
  SITE_SHARE_DESCRIPTION,
  SITE_TITLE,
  SITE_TWITTER_BASE,
} from '@/lib/site-metadata';
import { SITE_ROOT_PATH, getSiteUrl } from '@/lib/site-url';
import { cn } from '@/lib/utils';
import './globals.css';

const soraFont = Sora({
  variable: '--font-sora',
  subsets: ['latin'],
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: SITE_ROOT_TITLE,
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: 'Alex Cloudstar' }],
  openGraph: {
    ...SITE_OPEN_GRAPH_BASE,
    title: SITE_TITLE,
    description: SITE_SHARE_DESCRIPTION,
    url: SITE_ROOT_PATH,
  },
  twitter: {
    ...SITE_TWITTER_BASE,
    title: SITE_TITLE,
    description: SITE_SHARE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={cn(soraFont.variable, 'antialiased')}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
