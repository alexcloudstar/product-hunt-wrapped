import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import { Sora } from 'next/font/google';

import { SITE_OPEN_GRAPH, SITE_TITLE, SITE_TWITTER } from '@/lib/site-metadata';
import { SITE_ROOT_PATH, getSiteUrl } from '@/lib/site-url';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import './globals.css';

const soraFont = Sora({
  variable: '--font-sora',
  subsets: ['latin'],
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: `${SITE_TITLE} | Your Maker Year in Review`,
  description: `Discover your ${WRAP_YEAR} Product Hunt impact. Analyze your launches, upvotes, and global rankings with a personalized data-driven story.`,
  keywords: [
    'Product Hunt',
    `Wrapped ${WRAP_YEAR}`,
    'Maker Stats',
    'ShipFast',
    'Tech Trends',
    'Startup Data',
  ],
  authors: [{ name: 'Alex Cloudstar' }],
  openGraph: {
    ...SITE_OPEN_GRAPH,
    title: SITE_TITLE,
    description: `I just generated my Product Hunt ${WRAP_YEAR} Maker Recap. Check out my stats!`,
    url: SITE_ROOT_PATH,
  },
  twitter: {
    ...SITE_TWITTER,
    title: SITE_TITLE,
    description: 'My year as a maker, visualized. Generate your PH Wrapped now.',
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
