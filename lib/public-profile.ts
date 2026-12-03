import type { YearSummary } from './year-summary';

const USERNAME_PATTERN = /^[a-z0-9_]{1,255}$/;
const USERNAME_PREFIX = '@';

export type PublicSnapshotRow = {
  year: number;
  launches: number;
  votesReceived: number;
  comments: number;
  numberOneCount: number;
  bestDailyRank: number | null;
  bestYearlyRank: number | null;
  name: string | null;
  headline: string | null;
  avatarUrl: string | null;
  bestLaunchThumbnailUrl: string | null;
  revealedAt: Date | null;
};

export type PublicMaker = {
  username: string;
  name: string | null;
  headline: string | null;
  avatarUrl: string | null;
  years: YearSummary[];
};

export type PublicProfileResult =
  | { status: 'found'; maker: PublicMaker }
  | { status: 'not_found' };

type PublicMakerRecord = {
  optedOut: boolean;
  publicConsentAt: Date | null;
};

type BuildPublicProfileInput = {
  username: string;
  maker: PublicMakerRecord | null;
  rows: PublicSnapshotRow[];
  currentYear: number;
};

const NOT_FOUND: PublicProfileResult = { status: 'not_found' };

export function normalizeUsername(raw: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const withoutPrefix = decoded.startsWith(USERNAME_PREFIX) ? decoded.slice(1) : decoded;
  const lowered = withoutPrefix.toLowerCase();
  return USERNAME_PATTERN.test(lowered) ? lowered : null;
}

const toYearSummary = (row: PublicSnapshotRow): YearSummary => ({
  year: row.year,
  launches: row.launches,
  upvotes: row.votesReceived,
  comments: row.comments,
  numberOneCount: row.numberOneCount,
  bestDailyRank: row.bestDailyRank,
  bestYearlyRank: row.bestYearlyRank,
  bestLaunchThumbnailUrl: row.bestLaunchThumbnailUrl,
});

const isVisibleRow = (row: PublicSnapshotRow, currentYear: number): boolean =>
  row.year < currentYear || row.revealedAt !== null;

export function buildPublicProfile({
  username,
  maker,
  rows,
  currentYear,
}: BuildPublicProfileInput): PublicProfileResult {
  if (!maker || maker.optedOut || maker.publicConsentAt === null) return NOT_FOUND;

  const visibleRows = rows
    .filter((row) => isVisibleRow(row, currentYear))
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
      years: visibleRows.map(toYearSummary),
    },
  };
}
