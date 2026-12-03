import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import { Sora } from 'next/font/google';

import { SITE_ROOT_PATH, getSiteUrl } from '@/lib/site-url';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import './globals.css';

const SITE_OG_IMAGE_PATH = '/og-image.jpg';
const SITE_OG_IMAGE_SIZE = { width: 1200, height: 630 };
const SITE_TITLE = `Product Hunt Wrapped ${WRAP_YEAR}`;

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
    title: SITE_TITLE,
    description: `I just generated my Product Hunt ${WRAP_YEAR} Maker Recap. Check out my stats!`,
    url: SITE_ROOT_PATH,
    siteName: 'PH Wrapped',
    images: [
      {
        url: SITE_OG_IMAGE_PATH,
        ...SITE_OG_IMAGE_SIZE,
        alt: `${SITE_TITLE} Dashboard`,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: 'My year as a maker, visualized. Generate your PH Wrapped now.',
    creator: '@alexcloudstar',
    images: [SITE_OG_IMAGE_PATH],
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
