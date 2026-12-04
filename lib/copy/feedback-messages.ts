import type { TGetUserDataError } from '@/lib/ph-response';

import { AUTH_MESSAGES } from './auth-messages';

type TRevealError = TGetUserDataError | 'invalid_year' | 'db_error' | 'thrown';

export type TRevealFailure = {
  message: string;
  needsSignIn: boolean;
};

export const SHARE_MESSAGES = {
  saveFailed: "Couldn't save the image. Take a screenshot instead.",
  shareFailed: "Couldn't share the image. Take a screenshot instead.",
  copied: 'Copied',
  copyFailed: "Couldn't copy. Select the text below instead.",
};

export const PUBLIC_SHARE_MESSAGES = {
  copied: 'Link copied',
  copyFailed: "Couldn't copy. Select the link below instead.",
};

export const REVEAL_MESSAGES = {
  failed: "Couldn't add this year to your public page.",
  signInAgain: 'Your session expired. Sign in again to add this year to your page.',
  retry: 'Try again',
  signIn: 'Sign in',
};

export function getRevealFailure(error: TRevealError): TRevealFailure {
  switch (error) {
    case 'unauthenticated':
      return { message: REVEAL_MESSAGES.signInAgain, needsSignIn: true };
    case 'rate_limited':
      return { message: AUTH_MESSAGES.rate_limited, needsSignIn: false };
    case 'ph_error':
    case 'db_error':
    case 'invalid_year':
    case 'thrown':
      return { message: REVEAL_MESSAGES.failed, needsSignIn: false };
  }
}
