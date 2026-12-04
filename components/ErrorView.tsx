'use client';

import { useEffect } from 'react';

import Card from '@/components/ui/Card';
import {
  ERROR_BOUNDARY_LOG_LABEL,
  ERROR_PAGE_MESSAGE,
  ERROR_RETRY_LABEL,
} from '@/lib/copy/error-messages';
import { PUBLIC_SCREEN_CLASS } from '@/lib/styles/public-screen-styles';
import { getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

const ERROR_VIEW_CLASS = cn(
  PUBLIC_SCREEN_CLASS,
  'flex flex-col items-center justify-center px-5 text-center font-sans',
);
const ERROR_CARD_CLASS = 'flex w-full max-w-sm flex-col items-center gap-6 p-8';
const ERROR_MESSAGE_CLASS = 'text-lg font-extrabold text-persona-ink';

type TErrorViewProps = {
  error: unknown;
  retry: () => void;
};

const ErrorView = ({ error, retry }: TErrorViewProps) => {
  useEffect(() => {
    console.error(ERROR_BOUNDARY_LOG_LABEL, error);
  }, [error]);

  return (
    <main className={ERROR_VIEW_CLASS}>
      <Card className={ERROR_CARD_CLASS}>
        <p role='alert' className={ERROR_MESSAGE_CLASS}>
          {ERROR_PAGE_MESSAGE}
        </p>
        <button type='button' onClick={retry} className={getButtonClass('primary')}>
          {ERROR_RETRY_LABEL}
        </button>
      </Card>
    </main>
  );
};

export default ErrorView;
