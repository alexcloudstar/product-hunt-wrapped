import { toLaunchGoals } from './launch-goal';
import type { TWrapAccount, TWrapProfile } from './ph-response';
import { getStaleDeleteScope, type TStaleDeleteScope } from './stale-snapshots';
import { WRAP_YEAR } from './year';
import { getLaunchYear, getYearStats } from './year-stats';
import type { TLaunch } from './year-stats';
import { summarizeYearStats } from './year-summary';

export type TSnapshotRow = {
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

export type TSnapshotWritePlan = {
  rows: TSnapshotRow[];
  staleDeleteScope: TStaleDeleteScope;
  shouldUpdateThumbnails: boolean;
};

export type TSavedAccount = Pick<
  TWrapAccount,
  'hasOptedOut' | 'hasPublicPage' | 'revealedYears' | 'launchGoals'
>;

export type TSavedSnapshot = { year: number; revealedAt: Date | null; launchGoal: number | null };

export type TSavedMaker = { hasOptedOut: boolean };

type TSavedAccountInput = {
  maker: TSavedMaker | undefined;
  writtenRows: TSnapshotRow[] | null;
  savedSnapshots: TSavedSnapshot[];
};

const NO_ROWS = 0;

const OPTED_OUT_ACCOUNT: TSavedAccount = {
  hasOptedOut: true,
  hasPublicPage: false,
  revealedYears: [],
  launchGoals: {},
};

type TPublicPageAfterSaveInput = {
  hasOptedOut: boolean;
  hasConsent: boolean;
  writtenRows: TSnapshotRow[] | null;
  hasExistingRows: boolean;
};

type TSnapshotWriteInput = {
  isTruncated: boolean;
  hasOptedOut: boolean;
  isThumbnailFetchOk: boolean;
  rows: TSnapshotRow[];
  launchCount: number;
  reportedLaunchCount: number | null;
};

function getLaunchYearsNewestFirst(launches: TLaunch[]): number[] {
  const years = new Set<number>(launches.map(getLaunchYear).filter(year => year <= WRAP_YEAR));
  return [...years].sort((a, b) => b - a);
}

export function toSnapshotRows(
  profile: TWrapProfile,
  launches: TLaunch[],
  thumbnails: Record<string, string | null>,
): TSnapshotRow[] {
  return getLaunchYearsNewestFirst(launches).map(year => {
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
  hasOptedOut,
  isThumbnailFetchOk,
  rows,
  launchCount,
  reportedLaunchCount,
}: TSnapshotWriteInput): TSnapshotWritePlan | null {
  if (isTruncated || hasOptedOut) {
    return null;
  }
  return {
    rows,
    staleDeleteScope: getStaleDeleteScope({
      writtenYears: rows.map(row => row.year),
      launchCount,
      reportedLaunchCount,
    }),
    shouldUpdateThumbnails: isThumbnailFetchOk,
  };
}

export function hasPublicPageAfterSave({
  hasOptedOut,
  hasConsent,
  writtenRows,
  hasExistingRows,
}: TPublicPageAfterSaveInput): boolean {
  if (hasOptedOut || !hasConsent) {
    return false;
  }
  return hasExistingRows || (writtenRows?.length ?? NO_ROWS) > NO_ROWS;
}

function getRevealedYears(snapshots: TSavedSnapshot[]): number[] {
  return snapshots.filter(snapshot => snapshot.revealedAt !== null).map(snapshot => snapshot.year);
}

export function toSavedAccount({
  maker,
  writtenRows,
  savedSnapshots,
}: TSavedAccountInput): TSavedAccount {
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
  account: Pick<TSavedAccount, 'hasOptedOut'>,
  writtenRows: TSnapshotRow[] | null,
): TSnapshotRow[] {
  return account.hasOptedOut || writtenRows === null ? [] : writtenRows;
}
