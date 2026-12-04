import { PROFILE_STEP } from './story-state';

type TBlurInput = {
  wasInside: boolean;
  hasMovedInside: boolean | null;
};

export function isFocusInsideStoryAfterBlur({ wasInside, hasMovedInside }: TBlurInput): boolean {
  return hasMovedInside ?? wasInside;
}

export function shouldRestoreStoryFocus(wasFocusInsideStory: boolean): boolean {
  return wasFocusInsideStory;
}

export function isOutsideStory(step: number): boolean {
  return step <= PROFILE_STEP;
}
