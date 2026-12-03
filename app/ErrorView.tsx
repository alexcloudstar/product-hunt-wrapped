'use client';

import { useEffect } from 'react';

import {
  ERROR_BOUNDARY_LOG_LABEL,
  ERROR_PAGE_MESSAGE,
  ERROR_RETRY_LABEL,
} from '@/lib/error-messages';
import { getButtonClass } from '@/lib/ui-styles';

const ERROR_VIEW_CLASS =
  'min-h-dvh bg-black text-white flex flex-col items-center justify-center gap-6 px-5 text-center font-sans';
const ERROR_MESSAGE_CLASS = 'text-lg font-black';

export default function ErrorView({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(ERROR_BOUNDARY_LOG_LABEL, error);
  }, [error]);

  return (
    <main className={ERROR_VIEW_CLASS}>
      <p role='alert' className={ERROR_MESSAGE_CLASS}>
        {ERROR_PAGE_MESSAGE}
      </p>
      <button
        type='button'
        onClick={retry}
        className={getButtonClass('primary')}
      >
        {ERROR_RETRY_LABEL}
      </button>
    </main>
  );
}
