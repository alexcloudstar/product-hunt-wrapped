import type { AuthErrorCode } from './oauth';

type ResultError = 'unauthenticated' | 'rate_limited' | 'ph_error';
type AuthMessageKey = AuthErrorCode | 'rate_limited';
export type RemoveStatsError = ResultError | 'db_error';

export const AUTH_MESSAGES: Record<AuthMessageKey, string> = {
  denied: 'Sign in was cancelled. Nothing was shared.',
  expired: 'Sign in timed out. Try again.',
  failed: "Couldn't sign in with Product Hunt. Try again.",
  rate_limited: 'Product Hunt is busy right now. Try again in a few minutes.',
};

export const STATS_MESSAGES = {
  removed: 'Stats removed',
  remove: 'Remove my stats',
  failed: "Couldn't remove your stats. Try again.",
  signInAgain: 'Your session expired. Sign in again to remove your stats.',
};

const RESULT_ERROR_KEYS: Record<ResultError, AuthMessageKey> = {
  unauthenticated: 'expired',
  rate_limited: 'rate_limited',
  ph_error: 'failed',
};

export function getAuthErrorMessage(code: AuthErrorCode): string {
  return AUTH_MESSAGES[code];
}

const STATS_DISCLOSURE =
  'Your launch stats appear on your public page and the leaderboard. Remove them anytime.';

export function getStatsDisclosure(): string {
  return STATS_DISCLOSURE;
}

export function getResultErrorMessage(error: ResultError): string {
  return AUTH_MESSAGES[RESULT_ERROR_KEYS[error]];
}

export function getRemoveStatsErrorMessage(error: RemoveStatsError): string {
  switch (error) {
    case 'unauthenticated':
      return STATS_MESSAGES.signInAgain;
    case 'rate_limited':
      return getResultErrorMessage(error);
    case 'ph_error':
    case 'db_error':
      return STATS_MESSAGES.failed;
  }
}
