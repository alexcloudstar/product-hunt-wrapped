'use server';

import { and, eq, isNotNull, notInArray, sql } from 'drizzle-orm';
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
  readThumbnailUrls,
} from '@/lib/ph-thumbnails';
import { getBestLaunchIds, getProfileYears } from '@/lib/profile-years';
import { deleteSession, getSessionToken } from '@/lib/session';
import { planSnapshotWrite, toSnapshotRows } from '@/lib/snapshot';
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

type ThumbnailFetch = {
  thumbnails: Record<string, string | null>;
  isFetchOk: boolean;
};

const recordMakerConsent = async (username: string): Promise<void> => {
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
};

const hasOptedOutOfLeaderboard = async (username: string): Promise<boolean> => {
  const [maker] = await db
    .select({ optedOut: makers_table.leaderboard_opt_out })
    .from(makers_table)
    .where(eq(makers_table.username, username))
    .limit(1);

  return maker?.optedOut ?? false;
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
  yearsToKeep: number[],
): Promise<void> => {
  const isOwnedByMaker = eq(wrap_snapshots.username, username);
  const condition =
    yearsToKeep.length === 0
      ? isOwnedByMaker
      : and(isOwnedByMaker, notInArray(wrap_snapshots.year, yearsToKeep));

  await db.delete(wrap_snapshots).where(condition);
};

const getRevealedYears = async (username: string): Promise<number[]> => {
  try {
    const rows = await db
      .select({ year: wrap_snapshots.year })
      .from(wrap_snapshots)
      .where(and(eq(wrap_snapshots.username, username), isNotNull(wrap_snapshots.revealedAt)));

    return rows.map((row) => row.year);
  } catch (error) {
    console.error('Failed to read revealed years', error);
    return [];
  }
};

const saveWrap = async (
  { profile, launches, isTruncated }: WrapData,
  { thumbnails, isFetchOk }: ThumbnailFetch,
): Promise<SavedAccount> => {
  let hasOptedOut = false;

  try {
    await recordMakerConsent(profile.username);
    hasOptedOut = await hasOptedOutOfLeaderboard(profile.username);

    const plan = planSnapshotWrite({
      isTruncated,
      optedOut: hasOptedOut,
      isThumbnailFetchOk: isFetchOk,
      rows: toSnapshotRows(profile, launches, thumbnails),
    });

    if (plan === null) {
      return { hasOptedOut, hasPublicPage: false, revealedYears: [] };
    }

    await upsertSnapshotRows(plan.rows, plan.shouldUpdateThumbnails);
    await deleteStaleSnapshotRows(profile.username, plan.staleYearsCutoff);
    const revealedYears = await getRevealedYears(profile.username);

    return { hasOptedOut, hasPublicPage: plan.rows.length > 0, revealedYears };
  } catch (error) {
    console.error('Failed to save wrap', error);
    return { hasOptedOut, hasPublicPage: false, revealedYears: [] };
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

    return { thumbnails: readThumbnailUrls(launchIds, response.body), isFetchOk: true };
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

  const thumbnailFetch = await fetchThumbnails(token, launches);
  const savedAccount = await saveWrap(result.data, thumbnailFetch);

  if (isTruncated) {
    console.error('Wrap launches truncated at page cap', profile.username, MAX_LAUNCH_PAGES);
  }

  return {
    ok: true,
    data: result.data,
    account: { ...savedAccount, thumbnails: thumbnailFetch.thumbnails },
  };
};
