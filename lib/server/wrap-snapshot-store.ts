import 'server-only';

import { and, eq, exists, sql } from 'drizzle-orm';
import { revalidateTag } from 'next/cache';

import { db, makers_table, wrap_snapshots } from '@/db';
import { LEADERBOARD_REVALIDATE_PROFILE, LEADERBOARD_TAG } from '@/lib/leaderboard';
import type { TWrapData } from '@/lib/ph-response';
import type { TThumbnailFetch } from '@/lib/ph-thumbnails';
import { hasChangedRows } from '@/lib/row-changes';
import {
  getRankedRows,
  planSnapshotWrite,
  toSavedAccount,
  toSnapshotRows,
  type TSavedAccount,
  type TSavedMaker,
  type TSavedSnapshot,
  type TSnapshotRow,
  type TSnapshotWritePlan,
} from '@/lib/snapshot';
import { getStaleSnapshotCondition } from '@/lib/stale-snapshots';

type TSaveOutcome = {
  maker: TSavedMaker | undefined;
  savedSnapshots: TSavedSnapshot[];
  hasLeaderboardChange: boolean;
};

type TSavedWrap = {
  account: TSavedAccount;
  rankedRows: TSnapshotRow[];
};

const UNSAVED_ACCOUNT: TSavedAccount = {
  hasOptedOut: false,
  hasPublicPage: false,
  revealedYears: [],
  launchGoals: {},
};

export const UNSAVED_WRAP: TSavedWrap = { account: UNSAVED_ACCOUNT, rankedRows: [] };

const hasOptedOutOfLeaderboard = async (username: string): Promise<boolean> => {
  const [maker] = await db
    .select({ hasOptedOut: makers_table.leaderboard_opt_out })
    .from(makers_table)
    .where(eq(makers_table.username, username))
    .limit(1);

  return maker?.hasOptedOut ?? false;
};

export const readLeaderboardOptOut = async (username: string): Promise<boolean | null> => {
  try {
    return await hasOptedOutOfLeaderboard(username);
  } catch (error) {
    console.error('Failed to read leaderboard opt-out', error);
    return null;
  }
};

const buildConsentUpsert = (username: string) =>
  db
    .insert(makers_table)
    .values({ username, public_consent_at: sql`now()` })
    .onConflictDoUpdate({
      target: makers_table.username,
      set: { public_consent_at: sql`now()` },
    })
    .returning({ hasOptedOut: makers_table.leaderboard_opt_out });

const buildSnapshotUpsert = (rows: TSnapshotRow[], shouldUpdateThumbnails: boolean) =>
  db
    .insert(wrap_snapshots)
    .values(rows)
    .onConflictDoUpdate({
      target: [wrap_snapshots.username, wrap_snapshots.year],
      set: {
        name: sql`excluded.name`,
        headline: sql`excluded.headline`,
        avatarUrl: sql`excluded.avatar_url`,
        ...(shouldUpdateThumbnails && {
          bestLaunchThumbnailUrl: sql`excluded.best_launch_thumbnail_url`,
        }),
        launches: sql`excluded.launches`,
        votesReceived: sql`excluded.votes_received`,
        comments: sql`excluded.comments`,
        numberOneCount: sql`excluded.number_one_count`,
        bestDailyRank: sql`excluded.best_daily_rank`,
        bestYearlyRank: sql`excluded.best_yearly_rank`,
        updatedAt: sql`now()`,
      },
    });

const buildOptOutGuardDelete = (username: string) => {
  const optedOutMaker = db
    .select({ id: makers_table.id })
    .from(makers_table)
    .where(and(eq(makers_table.username, username), eq(makers_table.leaderboard_opt_out, true)));

  return db
    .delete(wrap_snapshots)
    .where(and(eq(wrap_snapshots.username, username), exists(optedOutMaker)));
};

const buildSavedSnapshotsRead = (username: string) =>
  db
    .select({
      year: wrap_snapshots.year,
      revealedAt: wrap_snapshots.revealedAt,
      launchGoal: wrap_snapshots.launchGoal,
    })
    .from(wrap_snapshots)
    .where(eq(wrap_snapshots.username, username));

const writeSnapshotsAtomically = async (
  username: string,
  { rows, staleDeleteScope, shouldUpdateThumbnails }: TSnapshotWritePlan,
): Promise<TSaveOutcome> => {
  const consentUpsert = buildConsentUpsert(username);
  const guardDelete = buildOptOutGuardDelete(username);
  const savedRead = buildSavedSnapshotsRead(username);

  if (rows.length === 0) {
    const [[maker], guardResult, savedSnapshots] = await db.batch([
      consentUpsert,
      guardDelete,
      savedRead,
    ]);
    return { maker, savedSnapshots, hasLeaderboardChange: hasChangedRows([guardResult]) };
  }

  const snapshotUpsert = buildSnapshotUpsert(rows, shouldUpdateThumbnails);
  const staleCondition = getStaleSnapshotCondition(username, staleDeleteScope);

  if (staleCondition === null) {
    const [[maker], upsertResult, guardResult, savedSnapshots] = await db.batch([
      consentUpsert,
      snapshotUpsert,
      guardDelete,
      savedRead,
    ]);
    return {
      maker,
      savedSnapshots,
      hasLeaderboardChange: hasChangedRows([upsertResult, guardResult]),
    };
  }

  const [[maker], upsertResult, staleResult, guardResult, savedSnapshots] = await db.batch([
    consentUpsert,
    snapshotUpsert,
    db.delete(wrap_snapshots).where(staleCondition),
    guardDelete,
    savedRead,
  ]);
  return {
    maker,
    savedSnapshots,
    hasLeaderboardChange: hasChangedRows([upsertResult, staleResult, guardResult]),
  };
};

const readSnapshotsAfterSkippedWrite = async (username: string): Promise<TSavedSnapshot[]> => {
  try {
    return await buildSavedSnapshotsRead(username);
  } catch (error) {
    console.error('Failed to read saved snapshots after a skipped write', username, error);
    return [];
  }
};

const recordConsentWithoutWrite = async (username: string): Promise<TSaveOutcome> => {
  const [maker] = await buildConsentUpsert(username);
  const savedSnapshots = await readSnapshotsAfterSkippedWrite(username);
  return { maker, savedSnapshots, hasLeaderboardChange: false };
};

export const saveWrap = async (
  { profile, launches, isTruncated }: TWrapData,
  { thumbnails, isFetchOk }: TThumbnailFetch,
  hasOptedOut: boolean,
  reportedLaunchCount: number | null,
): Promise<TSavedWrap> => {
  const { username } = profile;

  try {
    const plan = planSnapshotWrite({
      isTruncated,
      hasOptedOut,
      isThumbnailFetchOk: isFetchOk,
      rows: toSnapshotRows(profile, launches, thumbnails),
      launchCount: launches.length,
      reportedLaunchCount,
    });
    const { maker, savedSnapshots, hasLeaderboardChange } =
      plan === null
        ? await recordConsentWithoutWrite(username)
        : await writeSnapshotsAtomically(username, plan);

    if (hasLeaderboardChange) {
      revalidateTag(LEADERBOARD_TAG, LEADERBOARD_REVALIDATE_PROFILE);
    }

    const account = toSavedAccount({ maker, writtenRows: plan?.rows ?? null, savedSnapshots });
    return { account, rankedRows: getRankedRows(account, plan?.rows ?? null) };
  } catch (error) {
    console.error('Failed to save wrap', { username, isTruncated, hasOptedOut }, error);
    return { account: { ...UNSAVED_ACCOUNT, hasOptedOut }, rankedRows: [] };
  }
};
