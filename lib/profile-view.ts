import { getLaunchRows, type LaunchRow } from './launch-list';
import { selectPersona, type Persona } from './personas';
import { getProfileYears } from './profile-years';
import { compareToPreviousYear, type YearComparison } from './year-compare';
import { getYearStats, type Launch } from './year-stats';
import { summarizeYearStats, type YearSummary } from './year-summary';

export type YearCardModel = {
  summary: YearSummary;
  persona: Persona | null;
  comparison: YearComparison | null;
  isCurrentYear: boolean;
  isTeased: boolean;
  launchRows?: LaunchRow[];
};

type ProfileViewInput = {
  launches: Launch[];
  currentYear: number;
  thumbnails: Record<string, string | null>;
  revealedYears: number[];
};

type PublicLinkInput = {
  username: string;
  hasPublicPage: boolean;
  models: YearCardModel[];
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
}: ProfileViewInput): YearCardModel[] {
  return getProfileYears(launches, currentYear).map((year) => {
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

export function hasVisiblePublicYear(
  models: YearCardModel[],
  revealedYears: number[]
): boolean {
  return models.some(
    (model) => !model.isCurrentYear || revealedYears.includes(model.summary.year)
  );
}

export function mergeRevealedYears(
  sessionYears: number[],
  savedYears: number[]
): number[] {
  return [...new Set([...sessionYears, ...savedYears])];
}

export function getUnlockedYears(
  finishedYears: number[],
  savedRevealedYears: number[]
): number[] {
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
}: PublicLinkInput): string | null {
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
