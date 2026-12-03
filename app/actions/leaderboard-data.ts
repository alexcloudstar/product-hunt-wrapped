import { count, eq, sql } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';

import { db, makers_table, wrap_snapshots } from '@/db';
import {
  countVisibleByYear,
  getTopUsernames,
  LEADERBOARD_CACHE_SECONDS,
  LEADERBOARD_TAG,
  loadLeaderboardPositions,
  type LeaderboardMaker,
  type LeaderboardYear,
  type PositionRow,
} from '@/lib/leaderboard';
import type { LeaderboardPosition } from '@/lib/leaderboard-position';
import {
  MARQUEE_MAKER_LIMIT,
  pickMarqueeYear,
  PREVIOUS_YEAR_OFFSET,
  type MarqueeMakers,
} from '@/lib/marquee';
import { loadPersonaRarity, type PersonaRarity } from '@/lib/persona-rarity';
import { isPublicSnapshotVisible } from '@/lib/public-profile';
import { WRAP_YEAR } from '@/lib/year';

const POOL_CACHE_KEY = 'leaderboard-pool';
const YEARS_CACHE_KEY = 'leaderboard-years';
const CACHE_OPTIONS = { tags: [LEADERBOARD_TAG], revalidate: LEADERBOARD_CACHE_SECONDS };

const hasPublicConsent = sql<boolean>`${makers_table.public_consent_at} is not null`;
const isRevealed = sql<boolean>`${wrap_snapshots.revealedAt} is not null`;

const readYearRows = (year: number) =>
  db
    .select({
      username: wrap_snapshots.username,
      name: wrap_snapshots.name,
      avatarUrl: wrap_snapshots.avatarUrl,
      year: wrap_snapshots.year,
      launches: wrap_snapshots.launches,
      votesReceived: wrap_snapshots.votesReceived,
      comments: wrap_snapshots.comments,
      numberOneCount: wrap_snapshots.numberOneCount,
      bestDailyRank: wrap_snapshots.bestDailyRank,
      bestYearlyRank: wrap_snapshots.bestYearlyRank,
      isOptedOut: makers_table.leaderboard_opt_out,
      hasPublicConsent,
      isRevealed,
    })
    .from(wrap_snapshots)
    .innerJoin(makers_table, eq(makers_table.username, wrap_snapshots.username))
    .where(eq(wrap_snapshots.year, year));

const readYearVisibilityGroups = () =>
  db
    .select({
      year: wrap_snapshots.year,
      isOptedOut: makers_table.leaderboard_opt_out,
      hasPublicConsent,
      isRevealed,
      count: count(),
    })
    .from(wrap_snapshots)
    .innerJoin(makers_table, eq(makers_table.username, wrap_snapshots.username))
    .groupBy(wrap_snapshots.year, makers_table.leaderboard_opt_out, hasPublicConsent, isRevealed);

const toLeaderboardMaker = (row: LeaderboardMaker): LeaderboardMaker => ({
  username: row.username,
  name: row.name,
  avatarUrl: row.avatarUrl,
  year: row.year,
  launches: row.launches,
  votesReceived: row.votesReceived,
  comments: row.comments,
  numberOneCount: row.numberOneCount,
  bestDailyRank: row.bestDailyRank,
  bestYearlyRank: row.bestYearlyRank,
});

const loadVisibleMakers = async (year: number): Promise<LeaderboardMaker[]> => {
  const rows = await readYearRows(year);
  return rows
    .filter((row) =>
      isPublicSnapshotVisible(
        {
          year: row.year,
          isRevealed: row.isRevealed,
          isMakerOptedOut: row.isOptedOut,
          hasPublicConsent: row.hasPublicConsent,
        },
        WRAP_YEAR,
      ),
    )
    .map(toLeaderboardMaker);
};

const loadLeaderboardYears = async (): Promise<LeaderboardYear[]> =>
  countVisibleByYear(await readYearVisibilityGroups(), WRAP_YEAR);

export const getLeaderboardPool = unstable_cache(loadVisibleMakers, [POOL_CACHE_KEY], CACHE_OPTIONS);

export const getLeaderboardYears = unstable_cache(
  loadLeaderboardYears,
  [YEARS_CACHE_KEY],
  CACHE_OPTIONS,
);

export async function getMarqueeMakers(): Promise<MarqueeMakers | null> {
  const previousYear = WRAP_YEAR - PREVIOUS_YEAR_OFFSET;
  const [currentPool, previousPool] = await Promise.all([
    getLeaderboardPool(WRAP_YEAR),
    getLeaderboardPool(previousYear),
  ]);
  const year = pickMarqueeYear(WRAP_YEAR, currentPool.length, previousPool.length);
  if (year === null) return null;

  const pool = year === WRAP_YEAR ? currentPool : previousPool;
  return { year, usernames: getTopUsernames(pool, MARQUEE_MAKER_LIMIT) };
}

const reportPositionsError = (error: unknown): void => {
  console.error('Failed to read leaderboard positions', error);
};

export const getLeaderboardPositions = (
  rows: PositionRow[],
): Promise<Record<number, LeaderboardPosition>> =>
  loadLeaderboardPositions(rows, getLeaderboardPool, reportPositionsError);

const reportRarityError = (error: unknown): void => {
  console.error('Failed to read persona rarity', error);
};

export const getPersonaRarity = (years: number[]): Promise<PersonaRarity> =>
  loadPersonaRarity(years, getLeaderboardPool, reportRarityError);
