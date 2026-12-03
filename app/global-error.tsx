'use client';

import { ERROR_PAGE_TITLE } from '@/lib/error-messages';
import { PUBLIC_SCREEN_CLASS } from '@/lib/public-screen-styles';
import { cn } from '@/lib/utils';
import ErrorView from './ErrorView';
import './globals.css';

const GLOBAL_ERROR_BODY_CLASS = cn(PUBLIC_SCREEN_CLASS, 'font-sans antialiased');

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang='en'>
      <body className={GLOBAL_ERROR_BODY_CLASS}>
        <title>{ERROR_PAGE_TITLE}</title>
        <ErrorView error={error} retry={retry} />
      </body>
    </html>
  );
}
