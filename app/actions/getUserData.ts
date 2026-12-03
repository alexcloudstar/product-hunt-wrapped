'use server';

import { and, eq, exists, notInArray, sql } from 'drizzle-orm';
import { revalidateTag } from 'next/cache';

import { getLeaderboardPositions, getPersonaRarity } from '@/app/actions/leaderboard-data';
import { db, makers_table, wrap_snapshots } from '@/db';
import { LEADERBOARD_REVALIDATE_PROFILE, LEADERBOARD_TAG } from '@/lib/leaderboard';
import { getRarityYears } from '@/lib/persona-rarity';
import { postPhGraphql } from '@/lib/ph-client';
import { collectWrapData } from '@/lib/ph-pager';
import { LAUNCH_PAGE_SIZE, MAX_LAUNCH_PAGES, WRAP_QUERY } from '@/lib/ph-query';
import { classifyPhResponse } from '@/lib/ph-response';
import type {
  GetUserDataResult,
  PhPageResult,
  WrapData,
} from '@/lib/ph-response';
import {
  buildThumbnailsQuery,
  buildThumbnailsVariables,
  classifyThumbnailResponse,
  readThumbnailUrls,
  type ThumbnailFetch,
} from '@/lib/ph-thumbnails';
import { getBestLaunchIds, getProfileYears } from '@/lib/profile-years';
import { hasChangedRows } from '@/lib/row-changes';
import { deleteSession, getSessionToken } from '@/lib/session';
import {
  getRankedRows,
  getStaleDeleteScope,
  planSnapshotWrite,
  toSavedAccount,
  toSnapshotRows,
} from '@/lib/snapshot';
import type {
  SavedAccount,
  SavedMaker,
  SavedSnapshot,
  SnapshotRow,
  SnapshotWritePlan,
} from '@/lib/snapshot';
import { WRAP_YEAR } from '@/lib/year';
import type { Launch } from '@/lib/year-stats';

export type {
  GetUserDataResult,
  GetUserDataError,
  WrapAccount,
  WrapData,
  WrapProfile,
} from '@/lib/ph-response';
export type { Launch } from '@/lib/year-stats';

type SaveOutcome = {
  maker: SavedMaker | undefined;
  savedSnapshots: SavedSnapshot[];
  hasLeaderboardChange: boolean;
};

type SavedWrap = {
  account: SavedAccount;
  rankedRows: SnapshotRow[];
};

const UNSAVED_ACCOUNT: SavedAccount = {
  hasOptedOut: false,
  hasPublicPage: false,
  revealedYears: [],
  launchGoals: {},
};

const UNSAVED_WRAP: SavedWrap = { account: UNSAVED_ACCOUNT, rankedRows: [] };

const SKIPPED_THUMBNAIL_FETCH: ThumbnailFetch = { thumbnails: {}, isFetchOk: false };

const hasOptedOutOfLeaderboard = async (username: string): Promise<boolean> => {
  const [maker] = await db
    .select({ optedOut: makers_table.leaderboard_opt_out })
    .from(makers_table)
    .where(eq(makers_table.username, username))
    .limit(1);

  return maker?.optedOut ?? false;
};

const readLeaderboardOptOut = async (username: string): Promise<boolean | null> => {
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

const buildSnapshotUpsert = (rows: SnapshotRow[], shouldUpdateThumbnails: boolean) =>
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

const buildStaleSnapshotDelete = (username: string, staleYearsCutoff: number[]) => {
  const isOwnedByMaker = eq(wrap_snapshots.username, username);
  const scope = getStaleDeleteScope(staleYearsCutoff);
  const condition =
    scope.kind === 'all'
      ? isOwnedByMaker
      : and(isOwnedByMaker, notInArray(wrap_snapshots.year, scope.years));

  return db.delete(wrap_snapshots).where(condition);
};

const buildOptOutGuardDelete = (username: string) => {
  const optedOutMaker = db
    .select({ id: makers_table.id })
    .from(makers_table)
    .where(
      and(eq(makers_table.username, username), eq(makers_table.leaderboard_opt_out, true)),
    );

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
  { rows, staleYearsCutoff, shouldUpdateThumbnails }: SnapshotWritePlan,
): Promise<SaveOutcome> => {
  const consentUpsert = buildConsentUpsert(username);
  const staleDelete = buildStaleSnapshotDelete(username, staleYearsCutoff);
  const guardDelete = buildOptOutGuardDelete(username);
  const savedRead = buildSavedSnapshotsRead(username);

  if (rows.length === 0) {
    const [[maker], staleResult, guardResult, savedSnapshots] = await db.batch([
      consentUpsert,
      staleDelete,
      guardDelete,
      savedRead,
    ]);
    return {
      maker,
      savedSnapshots,
      hasLeaderboardChange: hasChangedRows([staleResult, guardResult]),
    };
  }

  const [[maker], upsertResult, staleResult, guardResult, savedSnapshots] = await db.batch([
    consentUpsert,
    buildSnapshotUpsert(rows, shouldUpdateThumbnails),
    staleDelete,
    guardDelete,
    savedRead,
  ]);
  return {
    maker,
    savedSnapshots,
    hasLeaderboardChange: hasChangedRows([upsertResult, staleResult, guardResult]),
  };
};

const readSnapshotsAfterSkippedWrite = async (username: string): Promise<SavedSnapshot[]> => {
  try {
    return await buildSavedSnapshotsRead(username);
  } catch (error) {
    console.error('Failed to read saved snapshots after a skipped write', username, error);
    return [];
  }
};

const recordConsentWithoutWrite = async (username: string): Promise<SaveOutcome> => {
  const [maker] = await buildConsentUpsert(username);
  const savedSnapshots = await readSnapshotsAfterSkippedWrite(username);
  return { maker, savedSnapshots, hasLeaderboardChange: false };
};

const saveWrap = async (
  { profile, launches, isTruncated }: WrapData,
  { thumbnails, isFetchOk }: ThumbnailFetch,
  hasOptedOut: boolean,
): Promise<SavedWrap> => {
  const { username } = profile;

  try {
    const plan = planSnapshotWrite({
      isTruncated,
      optedOut: hasOptedOut,
      isThumbnailFetchOk: isFetchOk,
      rows: toSnapshotRows(profile, launches, thumbnails),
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

const fetchThumbnails = async (
  token: string,
  launches: Launch[],
): Promise<ThumbnailFetch> => {
  const launchIds = getBestLaunchIds(launches, getProfileYears(launches, WRAP_YEAR));

  if (launchIds.length === 0) {
    return { thumbnails: {}, isFetchOk: true };
  }

  const failedFetch = { thumbnails: readThumbnailUrls(launchIds, undefined), isFetchOk: false };

  try {
    const response = await postPhGraphql(token, {
      query: buildThumbnailsQuery(launchIds),
      variables: buildThumbnailsVariables(launchIds),
    });

    if (!response.ok) {
      console.error('Failed to fetch launch thumbnails', response.error);
      return failedFetch;
    }

    const thumbnailFetch = classifyThumbnailResponse(launchIds, response.status, response.body);
    if (!thumbnailFetch.isFetchOk) {
      console.error('Launch thumbnails response was not usable', response.status);
    }
    return thumbnailFetch;
  } catch (error) {
    console.error('Failed to fetch launch thumbnails', error);
    return failedFetch;
  }
};

const fetchWrapPage = async (token: string, after: string | null): Promise<PhPageResult> => {
  const response = await postPhGraphql(token, {
    query: WRAP_QUERY,
    variables: { first: LAUNCH_PAGE_SIZE, after },
  });

  if (!response.ok) {
    return response;
  }

  return classifyPhResponse(response.status, response.body);
};

export const getUserData = async (): Promise<GetUserDataResult> => {
  const token = await getSessionToken();

  if (token === null) {
    return { ok: false, error: 'unauthenticated' };
  }

  const result = await collectWrapData(
    (after) => fetchWrapPage(token, after),
    MAX_LAUNCH_PAGES,
  );

  if (!result.ok) {
    if (result.error === 'unauthenticated') {
      await deleteSession();
    }
    return result;
  }

  const { profile, launches, isTruncated } = result.data;

  const hasOptedOut = await readLeaderboardOptOut(profile.username);
  const thumbnailFetch =
    hasOptedOut === true ? SKIPPED_THUMBNAIL_FETCH : await fetchThumbnails(token, launches);
  const { account, rankedRows } =
    hasOptedOut === null
      ? UNSAVED_WRAP
      : await saveWrap(result.data, thumbnailFetch, hasOptedOut);
  const leaderboardPositions = await getLeaderboardPositions(rankedRows);
  const personaRarity = await getPersonaRarity(getRarityYears(launches, WRAP_YEAR));

  if (isTruncated) {
    console.error('Wrap launches truncated at page cap', profile.username, MAX_LAUNCH_PAGES);
  }

  return {
    ok: true,
    data: result.data,
    account: {
      ...account,
      thumbnails: thumbnailFetch.thumbnails,
      leaderboardPositions,
      personaRarity,
    },
  };
};
