'use server';

import { and, eq, notInArray, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db, makers_table, wrap_snapshots } from '@/db';
import { postPhGraphql } from '@/lib/ph-client';
import { collectWrapData } from '@/lib/ph-pager';
import { LAUNCH_PAGE_SIZE, MAX_LAUNCH_PAGES, WRAP_QUERY } from '@/lib/ph-query';
import { classifyPhResponse } from '@/lib/ph-response';
import type {
  GetUserDataResult,
  PhPageResult,
  WrapAccount,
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
import { deleteSession, getSessionToken } from '@/lib/session';
import {
  getStaleDeleteScope,
  hasPublicPageAfterSave,
  planSnapshotWrite,
  toSnapshotRows,
} from '@/lib/snapshot';
import type { SnapshotRow } from '@/lib/snapshot';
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

type SavedAccount = Pick<WrapAccount, 'hasOptedOut' | 'hasPublicPage' | 'revealedYears'>;

type SavedSnapshot = { year: number; revealedAt: Date | null };

const UNSAVED_ACCOUNT: SavedAccount = {
  hasOptedOut: false,
  hasPublicPage: false,
  revealedYears: [],
};

const OPTED_OUT_ACCOUNT: SavedAccount = {
  hasOptedOut: true,
  hasPublicPage: false,
  revealedYears: [],
};

const SKIPPED_THUMBNAIL_FETCH: ThumbnailFetch = { thumbnails: {}, isFetchOk: false };

const recordMakerConsent = async (username: string): Promise<boolean> => {
  const [maker] = await db
    .insert(makers_table)
    .values({ username, public_consent_at: sql`now()` })
    .onConflictDoUpdate({
      target: makers_table.username,
      set: { public_consent_at: sql`now()` },
    })
    .returning({ isFirstInsert: sql<boolean>`(xmax = 0)` });

  if (maker?.isFirstInsert) {
    revalidatePath('/');
  }

  return maker !== undefined;
};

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

const upsertSnapshotRows = async (
  rows: SnapshotRow[],
  shouldUpdateThumbnails: boolean,
): Promise<void> => {
  if (rows.length === 0) {
    return;
  }

  await db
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
};

const deleteStaleSnapshotRows = async (
  username: string,
  staleYearsCutoff: number[],
): Promise<void> => {
  const isOwnedByMaker = eq(wrap_snapshots.username, username);
  const scope = getStaleDeleteScope(staleYearsCutoff);
  const condition =
    scope.kind === 'all'
      ? isOwnedByMaker
      : and(isOwnedByMaker, notInArray(wrap_snapshots.year, scope.years));

  await db.delete(wrap_snapshots).where(condition);
};

const deleteAllSnapshotRows = async (username: string): Promise<void> => {
  await db.delete(wrap_snapshots).where(eq(wrap_snapshots.username, username));
};

const readSavedSnapshots = async (username: string): Promise<SavedSnapshot[]> => {
  try {
    return await db
      .select({ year: wrap_snapshots.year, revealedAt: wrap_snapshots.revealedAt })
      .from(wrap_snapshots)
      .where(eq(wrap_snapshots.username, username));
  } catch (error) {
    console.error('Failed to read saved snapshots', error);
    return [];
  }
};

const getRevealedYears = (snapshots: SavedSnapshot[]): number[] =>
  snapshots.filter((snapshot) => snapshot.revealedAt !== null).map((snapshot) => snapshot.year);

const saveWrap = async (
  { profile, launches, isTruncated }: WrapData,
  { thumbnails, isFetchOk }: ThumbnailFetch,
  hasOptedOut: boolean,
): Promise<SavedAccount> => {
  const { username } = profile;

  try {
    const hasConsent = await recordMakerConsent(username);
    const plan = planSnapshotWrite({
      isTruncated,
      optedOut: hasOptedOut,
      isThumbnailFetchOk: isFetchOk,
      rows: toSnapshotRows(profile, launches, thumbnails),
    });

    if (plan !== null) {
      await upsertSnapshotRows(plan.rows, plan.shouldUpdateThumbnails);
      await deleteStaleSnapshotRows(username, plan.staleYearsCutoff);

      if (await hasOptedOutOfLeaderboard(username)) {
        await deleteAllSnapshotRows(username);
        return OPTED_OUT_ACCOUNT;
      }
    }

    const savedSnapshots = await readSavedSnapshots(username);

    return {
      hasOptedOut,
      hasPublicPage: hasPublicPageAfterSave({
        hasOptedOut,
        hasConsent,
        writtenRows: plan?.rows ?? null,
        hasExistingRows: savedSnapshots.length > 0,
      }),
      revealedYears: getRevealedYears(savedSnapshots),
    };
  } catch (error) {
    console.error('Failed to save wrap', error);
    return { ...UNSAVED_ACCOUNT, hasOptedOut };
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
  const savedAccount =
    hasOptedOut === null
      ? UNSAVED_ACCOUNT
      : await saveWrap(result.data, thumbnailFetch, hasOptedOut);

  if (isTruncated) {
    console.error('Wrap launches truncated at page cap', profile.username, MAX_LAUNCH_PAGES);
  }

  return {
    ok: true,
    data: result.data,
    account: { ...savedAccount, thumbnails: thumbnailFetch.thumbnails },
  };
};
