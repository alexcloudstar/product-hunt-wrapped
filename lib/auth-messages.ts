import type { AuthErrorCode } from './oauth';

type ResultError = 'unauthenticated' | 'rate_limited' | 'ph_error';
type AuthMessageKey = AuthErrorCode | 'rate_limited';

export const AUTH_MESSAGES: Record<AuthMessageKey, string> = {
  denied: 'Sign in was cancelled. Nothing was shared.',
  expired: 'Sign in timed out. Try again.',
  failed: "Couldn't sign in with Product Hunt. Try again.",
  rate_limited: 'Product Hunt is busy right now. Try again in a few minutes.',
};

const RESULT_ERROR_KEYS: Record<ResultError, AuthMessageKey> = {
  unauthenticated: 'expired',
  rate_limited: 'rate_limited',
  ph_error: 'failed',
};

export function getAuthErrorMessage(code: AuthErrorCode): string {
  return AUTH_MESSAGES[code];
}

export function getResultErrorMessage(error: ResultError): string {
  return AUTH_MESSAGES[RESULT_ERROR_KEYS[error]];
}
