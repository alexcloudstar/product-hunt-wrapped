import type { TLeaderboardYear } from './leaderboard';

export const MARQUEE_MAKER_LIMIT = 20;
export const MIN_MARQUEE_MAKERS = 10;
export const PREVIOUS_YEAR_OFFSET = 1;
export const MIN_MARQUEE_DURATION_SECONDS = 20;
export const NAME_MARQUEE_SECONDS_PER_ITEM = 4.25;
export const RECAP_MARQUEE_SECONDS_PER_ITEM = 6.8;

const EMPTY_YEAR_COUNT = 0;

export type TMarqueeMakers = {
  year: number;
  usernames: string[];
};

export function getMarqueeDurationSeconds(itemCount: number, secondsPerItem: number): number {
  return Math.max(MIN_MARQUEE_DURATION_SECONDS, itemCount * secondsPerItem);
}

export function pickMarqueeYear(
  currentYear: number,
  currentYearCount: number,
  previousYearCount: number,
): number | null {
  if (currentYearCount >= MIN_MARQUEE_MAKERS) return currentYear;
  if (previousYearCount > EMPTY_YEAR_COUNT) return currentYear - PREVIOUS_YEAR_OFFSET;
  if (currentYearCount > EMPTY_YEAR_COUNT) return currentYear;
  return null;
}

export const getYearMakerCount = (years: TLeaderboardYear[], year: number): number =>
  years.find(entry => entry.year === year)?.count ?? EMPTY_YEAR_COUNT;

export const isMarqueeCopy = (index: number, itemCount: number): boolean => index >= itemCount;

export const shouldAnimateMarquee = (itemCount: number): boolean => itemCount >= MIN_MARQUEE_MAKERS;
