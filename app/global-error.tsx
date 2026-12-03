'use client';

import { ERROR_PAGE_TITLE } from '@/lib/error-messages';
import ErrorView from './ErrorView';
import './globals.css';

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang='en'>
      <body>
        <title>{ERROR_PAGE_TITLE}</title>
        <ErrorView error={error} retry={retry} />
      </body>
    </html>
  );
}
