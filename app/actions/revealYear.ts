'use server';

import { and, eq, isNull, sql } from 'drizzle-orm';
import { revalidateTag } from 'next/cache';

import { db, wrap_snapshots } from '@/db';
import { LEADERBOARD_REVALIDATE_PROFILE, LEADERBOARD_TAG } from '@/lib/leaderboard';
import type { GetUserDataError } from '@/lib/ph-response';
import { isRevealableYear } from '@/lib/reveal';
import { deleteSession, getSessionToken } from '@/lib/session';
import { fetchViewerUsername } from '@/lib/viewer-username';
import { WRAP_YEAR } from '@/lib/year';

export type RevealYearResult =
  | { ok: true }
  | { ok: false; error: GetUserDataError | 'invalid_year' | 'db_error' };

const markYearRevealed = async (
  username: string,
  year: number,
): Promise<void> => {
  await db
    .update(wrap_snapshots)
    .set({ revealedAt: sql`now()` })
    .where(
      and(
        eq(wrap_snapshots.username, username),
        eq(wrap_snapshots.year, year),
        isNull(wrap_snapshots.revealedAt),
      ),
    );
};

export const revealYear = async (year: number): Promise<RevealYearResult> => {
  if (!isRevealableYear(year, WRAP_YEAR)) {
    return { ok: false, error: 'invalid_year' };
  }

  const token = await getSessionToken();

  if (token === null) {
    return { ok: false, error: 'unauthenticated' };
  }

  const viewer = await fetchViewerUsername(token);

  if (!viewer.ok) {
    if (viewer.error === 'unauthenticated') {
      await deleteSession();
    }
    return viewer;
  }

  try {
    await markYearRevealed(viewer.username, year);
  } catch (error) {
    console.error('Failed to reveal wrap year', error);
    return { ok: false, error: 'db_error' };
  }

  revalidateTag(LEADERBOARD_TAG, LEADERBOARD_REVALIDATE_PROFILE);
  return { ok: true };
};
