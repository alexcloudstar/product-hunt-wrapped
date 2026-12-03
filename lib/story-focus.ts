import { PROFILE_STEP } from './story-state';

type TBlurInput = {
  wasInside: boolean;
  movedInside: boolean | null;
};

export function getFocusInsideStoryAfterBlur({
  wasInside,
  movedInside,
}: TBlurInput): boolean {
  return movedInside ?? wasInside;
}

export function shouldRestoreStoryFocus(wasFocusInsideStory: boolean): boolean {
  return wasFocusInsideStory;
}

export function isOutsideStory(step: number): boolean {
  return step <= PROFILE_STEP;
}
