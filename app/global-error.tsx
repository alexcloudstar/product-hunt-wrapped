'use client';

import { ERROR_PAGE_TITLE } from '@/lib/copy/error-messages';
import { soraFont } from '@/lib/fonts';
import { PUBLIC_SCREEN_CLASS } from '@/lib/styles/public-screen-styles';
import { cn } from '@/lib/utils';
import ErrorView from '@/components/ErrorView';
import './globals.css';

const GLOBAL_ERROR_BODY_CLASS = cn(soraFont.variable, PUBLIC_SCREEN_CLASS, 'font-sans antialiased');

type TGlobalErrorProps = {
  error: unknown;
  retry: () => void;
};

const GlobalError = ({ error, retry }: TGlobalErrorProps) => (
  <html lang='en'>
    <body className={GLOBAL_ERROR_BODY_CLASS}>
      <title>{ERROR_PAGE_TITLE}</title>
      <ErrorView error={error} retry={retry} />
    </body>
  </html>
);

export default GlobalError;
