import { toLaunchGoals } from './launch-goal';
import type { WrapAccount, WrapProfile } from './ph-response';
import { WRAP_YEAR } from './year';
import { getLaunchYear, getYearStats } from './year-stats';
import type { Launch } from './year-stats';
import { summarizeYearStats } from './year-summary';

export type SnapshotRow = {
  username: string;
  year: number;
  name: string;
  headline: string | null;
  avatarUrl: string;
  bestLaunchThumbnailUrl: string | null;
  launches: number;
  votesReceived: number;
  comments: number;
  numberOneCount: number;
  bestDailyRank: number | null;
  bestYearlyRank: number | null;
};

export type SnapshotWritePlan = {
  rows: SnapshotRow[];
  staleYearsCutoff: number[];
  shouldUpdateThumbnails: boolean;
};

export type StaleDeleteScope =
  | { kind: 'all' }
  | { kind: 'years_not_in'; years: number[] };

export type SavedAccount = Pick<
  WrapAccount,
  'hasOptedOut' | 'hasPublicPage' | 'revealedYears' | 'launchGoals'
>;

export type SavedSnapshot = { year: number; revealedAt: Date | null; launchGoal: number | null };

export type SavedMaker = { hasOptedOut: boolean };

type SavedAccountInput = {
  maker: SavedMaker | undefined;
  writtenRows: SnapshotRow[] | null;
  savedSnapshots: SavedSnapshot[];
};

const OPTED_OUT_ACCOUNT: SavedAccount = {
  hasOptedOut: true,
  hasPublicPage: false,
  revealedYears: [],
  launchGoals: {},
};

type PublicPageAfterSaveInput = {
  hasOptedOut: boolean;
  hasConsent: boolean;
  writtenRows: SnapshotRow[] | null;
  hasExistingRows: boolean;
};

type SnapshotWriteInput = {
  isTruncated: boolean;
  optedOut: boolean;
  isThumbnailFetchOk: boolean;
  rows: SnapshotRow[];
};

function getLaunchYearsNewestFirst(launches: Launch[]): number[] {
  const years = new Set<number>(
    launches.map(getLaunchYear).filter((year) => year <= WRAP_YEAR),
  );
  return [...years].sort((a, b) => b - a);
}

export function toSnapshotRows(
  profile: WrapProfile,
  launches: Launch[],
  thumbnails: Record<string, string | null>,
): SnapshotRow[] {
  return getLaunchYearsNewestFirst(launches).map((year) => {
    const stats = getYearStats(launches, year);
    const bestLaunchId = stats.bestLaunch?.id;
    const thumbnailUrl = bestLaunchId === undefined ? null : (thumbnails[bestLaunchId] ?? null);
    const summary = summarizeYearStats(stats, thumbnailUrl);

    return {
      username: profile.username,
      year: summary.year,
      name: profile.name,
      headline: profile.headline,
      avatarUrl: profile.profileImage,
      bestLaunchThumbnailUrl: summary.bestLaunchThumbnailUrl,
      launches: summary.launches,
      votesReceived: summary.upvotes,
      comments: summary.comments,
      numberOneCount: summary.numberOneCount,
      bestDailyRank: summary.bestDailyRank,
      bestYearlyRank: summary.bestYearlyRank,
    };
  });
}

export function planSnapshotWrite({
  isTruncated,
  optedOut,
  isThumbnailFetchOk,
  rows,
}: SnapshotWriteInput): SnapshotWritePlan | null {
  if (isTruncated || optedOut) {
    return null;
  }
  return {
    rows,
    staleYearsCutoff: rows.map((row) => row.year),
    shouldUpdateThumbnails: isThumbnailFetchOk,
  };
}

export function getStaleDeleteScope(staleYearsCutoff: number[]): StaleDeleteScope {
  return staleYearsCutoff.length === 0
    ? { kind: 'all' }
    : { kind: 'years_not_in', years: staleYearsCutoff };
}

export function hasPublicPageAfterSave({
  hasOptedOut,
  hasConsent,
  writtenRows,
  hasExistingRows,
}: PublicPageAfterSaveInput): boolean {
  if (hasOptedOut || !hasConsent) {
    return false;
  }
  return writtenRows === null ? hasExistingRows : writtenRows.length > 0;
}

function getRevealedYears(snapshots: SavedSnapshot[]): number[] {
  return snapshots
    .filter((snapshot) => snapshot.revealedAt !== null)
    .map((snapshot) => snapshot.year);
}

export function toSavedAccount({
  maker,
  writtenRows,
  savedSnapshots,
}: SavedAccountInput): SavedAccount {
  if (maker?.hasOptedOut) {
    return OPTED_OUT_ACCOUNT;
  }
  return {
    hasOptedOut: false,
    hasPublicPage: hasPublicPageAfterSave({
      hasOptedOut: false,
      hasConsent: maker !== undefined,
      writtenRows,
      hasExistingRows: savedSnapshots.length > 0,
    }),
    revealedYears: getRevealedYears(savedSnapshots),
    launchGoals: toLaunchGoals(savedSnapshots),
  };
}

export function getRankedRows(
  account: Pick<SavedAccount, 'hasOptedOut'>,
  writtenRows: SnapshotRow[] | null,
): SnapshotRow[] {
  return account.hasOptedOut || writtenRows === null ? [] : writtenRows;
}
