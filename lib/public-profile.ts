import type { TYearSummary } from './year-summary';

const USERNAME_PATTERN = /^[a-z0-9_]{1,255}$/;
const USERNAME_PREFIX = '@';

export type TSnapshotStats = {
  year: number;
  launches: number;
  votesReceived: number;
  comments: number;
  numberOneCount: number;
  bestDailyRank: number | null;
  bestYearlyRank: number | null;
};

export type TPublicSnapshotRow = TSnapshotStats & {
  name: string | null;
  headline: string | null;
  avatarUrl: string | null;
  bestLaunchThumbnailUrl: string | null;
  revealedAt: Date | null;
};

export type TPublicMaker = {
  username: string;
  name: string | null;
  headline: string | null;
  avatarUrl: string | null;
  years: TYearSummary[];
};

export type TPublicProfileResult =
  { status: 'found'; maker: TPublicMaker } | { status: 'not_found' };

type TSnapshotVisibility = {
  year: number;
  isRevealed: boolean;
  isMakerOptedOut: boolean;
  hasPublicConsent: boolean;
};

type TPublicMakerRecord = {
  hasOptedOut: boolean;
  publicConsentAt: Date | null;
};

type TBuildPublicProfileInput = {
  username: string;
  maker: TPublicMakerRecord | null;
  rows: TPublicSnapshotRow[];
  currentYear: number;
};

const NOT_FOUND: TPublicProfileResult = { status: 'not_found' };

export function normalizeUsername(raw: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch (error) {
    if (error instanceof URIError) {
      return null;
    }
    throw error;
  }
  const withoutPrefix = decoded.startsWith(USERNAME_PREFIX) ? decoded.slice(1) : decoded;
  const lowered = withoutPrefix.toLowerCase();
  return USERNAME_PATTERN.test(lowered) ? lowered : null;
}

export const toYearSummary = (
  row: TSnapshotStats,
  bestLaunchThumbnailUrl: string | null,
): TYearSummary => ({
  year: row.year,
  launches: row.launches,
  upvotes: row.votesReceived,
  comments: row.comments,
  numberOneCount: row.numberOneCount,
  bestDailyRank: row.bestDailyRank,
  bestYearlyRank: row.bestYearlyRank,
  bestLaunchThumbnailUrl,
});

export const isPublicSnapshotVisible = (
  { year, isRevealed, isMakerOptedOut, hasPublicConsent }: TSnapshotVisibility,
  currentYear: number,
): boolean => !isMakerOptedOut && hasPublicConsent && (year < currentYear || isRevealed);

export function buildPublicProfile({
  username,
  maker,
  rows,
  currentYear,
}: TBuildPublicProfileInput): TPublicProfileResult {
  if (!maker) return NOT_FOUND;

  const visibleRows = rows
    .filter(row =>
      isPublicSnapshotVisible(
        {
          year: row.year,
          isRevealed: row.revealedAt !== null,
          isMakerOptedOut: maker.hasOptedOut,
          hasPublicConsent: maker.publicConsentAt !== null,
        },
        currentYear,
      ),
    )
    .sort((a, b) => b.year - a.year);
  const newest = visibleRows[0];
  if (!newest) return NOT_FOUND;

  return {
    status: 'found',
    maker: {
      username,
      name: newest.name,
      headline: newest.headline,
      avatarUrl: newest.avatarUrl,
      years: visibleRows.map(row => toYearSummary(row, row.bestLaunchThumbnailUrl)),
    },
  };
}
