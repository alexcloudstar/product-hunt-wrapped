export type ProfileLoad =
  | { status: 'loading' }
  | { status: 'ready' }
  | { status: 'failed'; message: string };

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
