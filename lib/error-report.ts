export const ERROR_REPORT_EVENT = 'request_error';
export const ERROR_REPORT_MAX_MESSAGE_LENGTH = 300;
export const ERROR_REPORT_UNKNOWN_MESSAGE = 'Unknown error';

const QUERY_OR_HASH_PATTERN = /[?#]/;
const LINE_BREAK_PATTERN = /\r?\n/;

export type ErrorReportRequest = {
  path: string;
  method: string;
};

export type ErrorReportContext = {
  routerKind: string;
  routePath: string;
  routeType: string;
  renderSource?: string;
};

export type ErrorReport = {
  event: typeof ERROR_REPORT_EVENT;
  message: string;
  digest?: string;
  path: string;
  method: string;
  routerKind: string;
  routePath: string;
  routeType: string;
  renderSource?: string;
};

function getErrorMessage(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : ERROR_REPORT_UNKNOWN_MESSAGE;
  return message.split(LINE_BREAK_PATTERN)[0].slice(0, ERROR_REPORT_MAX_MESSAGE_LENGTH);
}

function getErrorDigest(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('digest' in error)) {
    return undefined;
  }
  return typeof error.digest === 'string' ? error.digest : undefined;
}

function stripQueryAndHash(path: string): string {
  return path.split(QUERY_OR_HASH_PATTERN)[0];
}

export function buildErrorReport(
  error: unknown,
  request: ErrorReportRequest,
  context: ErrorReportContext
): ErrorReport {
  const digest = getErrorDigest(error);

  return {
    event: ERROR_REPORT_EVENT,
    message: getErrorMessage(error),
    ...(digest !== undefined && { digest }),
    path: stripQueryAndHash(request.path),
    method: request.method,
    routerKind: context.routerKind,
    routePath: context.routePath,
    routeType: context.routeType,
    ...(context.renderSource !== undefined && { renderSource: context.renderSource }),
  };
}

export function formatErrorReport(
  error: unknown,
  request: ErrorReportRequest,
  context: ErrorReportContext
): string {
  return JSON.stringify(buildErrorReport(error, request, context));
}
