import { Analytics } from '@vercel/analytics/next';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { soraFont } from '@/lib/fonts';
import { getRootLayoutMetadata } from '@/lib/site-metadata';
import { getSiteUrl } from '@/lib/site-url';
import { cn } from '@/lib/utils';
import MotionProvider from '@/components/MotionProvider';
import './globals.css';

export const metadata: Metadata = getRootLayoutMetadata(getSiteUrl());

type TRootLayoutProps = Readonly<{
  children: ReactNode;
}>;

const RootLayout = ({ children }: TRootLayoutProps) => (
  <html lang='en'>
    <body className={cn(soraFont.variable, 'font-sans antialiased')}>
      <MotionProvider>{children}</MotionProvider>
      <Analytics />
    </body>
  </html>
);

export default RootLayout;
