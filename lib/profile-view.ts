import { getLaunchRows, type TLaunchRow } from './launch-list';
import { selectPersona, type TPersona } from './personas';
import { getProfileYears } from './profile-years';
import { compareToPreviousYear, type TYearComparison } from './year-compare';
import { getYearStats, type TLaunch } from './year-stats';
import { summarizeYearStats, type TYearSummary } from './year-summary';

export type TYearCardModel = {
  summary: TYearSummary;
  persona: TPersona | null;
  comparison: TYearComparison | null;
  isCurrentYear: boolean;
  isTeased: boolean;
  launchRows?: TLaunchRow[];
};

type TProfileViewInput = {
  launches: TLaunch[];
  currentYear: number;
  thumbnails: Record<string, string | null>;
  revealedYears: number[];
};

type TPublicLinkInput = {
  username: string;
  hasPublicPage: boolean;
  models: TYearCardModel[];
  sessionRevealedYears: number[];
  savedRevealedYears: number[];
};

const PUBLIC_PATH_PREFIX = '/@';
const PRODUCT_HUNT_PROFILE_PREFIX = 'https://www.producthunt.com/@';
const MIN_YEARS_FOR_TABS = 2;

export function getProfileView({
  launches,
  currentYear,
  thumbnails,
  revealedYears,
}: TProfileViewInput): TYearCardModel[] {
  return getProfileYears(launches, currentYear).map(year => {
    const stats = getYearStats(launches, year);
    const thumbnailUrl =
      stats.bestLaunch === null ? null : (thumbnails[stats.bestLaunch.id] ?? null);
    const summary = summarizeYearStats(stats, thumbnailUrl);
    const isCurrentYear = year === currentYear;
    const isTeased = isCurrentYear && !revealedYears.includes(year);

    return {
      summary,
      persona: isTeased ? null : selectPersona(summary),
      comparison: isTeased ? null : compareToPreviousYear(launches, stats),
      isCurrentYear,
      isTeased,
      launchRows: isTeased ? [] : getLaunchRows(stats.launches),
    };
  });
}

export function hasVisiblePublicYear(models: TYearCardModel[], revealedYears: number[]): boolean {
  return models.some(model => !model.isCurrentYear || revealedYears.includes(model.summary.year));
}

export function mergeRevealedYears(sessionYears: number[], savedYears: number[]): number[] {
  return [...new Set([...sessionYears, ...savedYears])];
}

export function getUnlockedYears(finishedYears: number[], savedRevealedYears: number[]): number[] {
  return mergeRevealedYears(finishedYears, savedRevealedYears);
}

export function addRevealedYear(revealedYears: number[], year: number): number[] {
  return revealedYears.includes(year) ? revealedYears : [...revealedYears, year];
}

export function getPublicProfilePath(username: string): string {
  return `${PUBLIC_PATH_PREFIX}${username}`;
}

export function getPublicLinkPath({
  username,
  hasPublicPage,
  models,
  sessionRevealedYears,
  savedRevealedYears,
}: TPublicLinkInput): string | null {
  const revealedYears = mergeRevealedYears(sessionRevealedYears, savedRevealedYears);
  return hasPublicPage && hasVisiblePublicYear(models, revealedYears)
    ? getPublicProfilePath(username)
    : null;
}

export function getProductHuntProfileUrl(username: string): string {
  return `${PRODUCT_HUNT_PROFILE_PREFIX}${username}`;
}

export function getWrapYearLabel(year: number): string {
  return `Wrap your ${year}`;
}

export function getReplayYearLabel(year: number): string {
  return `Replay ${year}`;
}

export function shouldShowYearTabs(yearCount: number): boolean {
  return yearCount >= MIN_YEARS_FOR_TABS;
}
