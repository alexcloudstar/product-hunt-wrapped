import type { TAuthErrorCode } from '@/lib/oauth';

type TResultError = 'unauthenticated' | 'rate_limited' | 'ph_error';
type TAuthMessageKey = TAuthErrorCode | 'rate_limited';
export type TRemoveStatsError = TResultError | 'db_error';
export type TRestoreStatsError = TRemoveStatsError;

export const AUTH_MESSAGES: Record<TAuthMessageKey, string> = {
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
  restore: 'Show my stats again',
  restoreFailed: "Couldn't restore your stats. Try again.",
  restoreSignInAgain: 'Your session expired. Sign in again to restore your stats.',
};

const RESULT_ERROR_KEYS: Record<TResultError, TAuthMessageKey> = {
  unauthenticated: 'expired',
  rate_limited: 'rate_limited',
  ph_error: 'failed',
};

export function getAuthErrorMessage(code: TAuthErrorCode): string {
  return AUTH_MESSAGES[code];
}

const STATS_DISCLOSURE =
  'Your launch stats appear on your public page and the leaderboard. Remove them anytime.';

export function getStatsDisclosure(): string {
  return STATS_DISCLOSURE;
}

export function getResultErrorMessage(error: TResultError): string {
  return AUTH_MESSAGES[RESULT_ERROR_KEYS[error]];
}

export function getRemoveStatsErrorMessage(error: TRemoveStatsError): string {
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

export function getRestoreStatsErrorMessage(error: TRestoreStatsError): string {
  switch (error) {
    case 'unauthenticated':
      return STATS_MESSAGES.restoreSignInAgain;
    case 'rate_limited':
      return getResultErrorMessage(error);
    case 'ph_error':
    case 'db_error':
      return STATS_MESSAGES.restoreFailed;
  }
}
