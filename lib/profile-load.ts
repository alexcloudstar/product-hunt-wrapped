import { AUTH_MESSAGES, getResultErrorMessage } from './auth-messages';
import type { GetUserDataResult, WrapAccount, WrapData } from './ph-response';
import { PROFILE_STEP, SIGN_IN_STEP } from './story-state';

export type ProfileLoad =
  | { status: 'loading' }
  | { status: 'ready' }
  | { status: 'failed'; message: string };

export type LoadPlan =
  | { status: 'ready'; data: WrapData; account: WrapAccount }
  | { status: 'sign_in'; step: number; message: string }
  | { status: 'failed'; step: number; message: string };

type StoryStartInput = {
  isIntroElapsed: boolean;
  isDataReady: boolean;
};

export const STORY_INTRO_MIN_MS = 1500;
const NO_DELAY_MS = 0;

export function getStoryIntroDelayMs(startedAtMs: number, nowMs: number): number {
  return Math.max(NO_DELAY_MS, STORY_INTRO_MIN_MS - (nowMs - startedAtMs));
}

export function shouldStartStory({
  isIntroElapsed,
  isDataReady,
}: StoryStartInput): boolean {
  return isIntroElapsed && isDataReady;
}

export function getStoryIntroText(year: number): string {
  return `Fetching your ${year}...`;
}

export function getProfileLoadError(load: ProfileLoad): string | null {
  return load.status === 'failed' ? load.message : null;
}

export function planLoadResult(result: GetUserDataResult | null): LoadPlan {
  if (result === null) {
    return { status: 'failed', step: PROFILE_STEP, message: AUTH_MESSAGES.failed };
  }
  if (result.ok) {
    return { status: 'ready', data: result.data, account: result.account };
  }
  if (result.error === 'unauthenticated') {
    return {
      status: 'sign_in',
      step: SIGN_IN_STEP,
      message: getResultErrorMessage(result.error),
    };
  }
  return {
    status: 'failed',
    step: PROFILE_STEP,
    message: getResultErrorMessage(result.error),
  };
}
