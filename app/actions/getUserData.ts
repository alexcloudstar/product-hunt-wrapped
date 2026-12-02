'use server';

import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db, makers_table, wrap_snapshots } from '@/db';
import { postPhGraphql } from '@/lib/ph-client';
import { collectWrapData } from '@/lib/ph-pager';
import { LAUNCH_PAGE_SIZE, MAX_LAUNCH_PAGES, WRAP_QUERY } from '@/lib/ph-query';
import { classifyPhResponse } from '@/lib/ph-response';
import type { GetUserDataResult, PhPageResult, WrapData } from '@/lib/ph-response';
import { deleteSession, getSessionToken } from '@/lib/session';
import { shouldWriteSnapshot, toSnapshotRow } from '@/lib/snapshot';
import { WRAP_YEAR } from '@/lib/year';
import { getYearStats } from '@/lib/year-stats';

export type {
  GetUserDataResult,
  GetUserDataError,
  WrapData,
  WrapProfile,
} from '@/lib/ph-response';
export type { Launch } from '@/lib/year-stats';

const recordMaker = async (username: string): Promise<void> => {
  try {
    const inserted = await db
      .insert(makers_table)
      .values({ username })
      .onConflictDoNothing()
      .returning({ id: makers_table.id });

    if (inserted.length > 0) {
      revalidatePath('/');
    }
  } catch (error) {
    console.error('Failed to record maker', error);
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

const saveWrapSnapshot = async ({ profile, launches, isTruncated }: WrapData): Promise<void> => {
  try {
    const stats = getYearStats(launches, WRAP_YEAR);
    const optedOut = await hasOptedOutOfLeaderboard(profile.username);

    if (!shouldWriteSnapshot({ isTruncated, launchCount: stats.launchCount, optedOut })) {
      return;
    }

    const row = toSnapshotRow(profile, stats);

    await db
      .insert(wrap_snapshots)
      .values(row)
      .onConflictDoUpdate({
        target: [wrap_snapshots.username, wrap_snapshots.year],
        set: {
          avatarUrl: row.avatarUrl,
          launches: row.launches,
          votesReceived: row.votesReceived,
          comments: row.comments,
          numberOneCount: row.numberOneCount,
          bestDailyRank: row.bestDailyRank,
          bestYearlyRank: row.bestYearlyRank,
          updatedAt: sql`now()`,
        },
      });
  } catch (error) {
    console.error('Failed to save wrap snapshot', error);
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

  const { profile, isTruncated } = result.data;

  await recordMaker(profile.username);
  await saveWrapSnapshot(result.data);

  if (isTruncated) {
    console.error('Wrap launches truncated at page cap', profile.username, MAX_LAUNCH_PAGES);
  }

  return result;
};
