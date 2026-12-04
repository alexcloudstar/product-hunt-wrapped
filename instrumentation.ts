import type { Instrumentation } from 'next';

import { formatErrorReport } from '@/lib/error-report';

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  console.error(formatErrorReport(error, request, context));
};
