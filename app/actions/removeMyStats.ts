'use server';

import { eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';

import { db, makers_table, wrap_snapshots } from '@/db';
import { LEADERBOARD_TAG } from '@/lib/leaderboard';
import type { GetUserDataError } from '@/lib/ph-response';
import { deleteSession, getSessionToken } from '@/lib/session';
import { fetchViewerUsername } from '@/lib/viewer-username';

export type RemoveMyStatsResult =
  | { ok: true }
  | { ok: false; error: GetUserDataError | 'db_error' };

const optOutAndDeleteSnapshots = async (username: string): Promise<void> => {
  await db.batch([
    db
      .insert(makers_table)
      .values({ username, leaderboard_opt_out: true })
      .onConflictDoUpdate({
        target: makers_table.username,
        set: { leaderboard_opt_out: true },
      }),
    db.delete(wrap_snapshots).where(eq(wrap_snapshots.username, username)),
  ]);
};

export const removeMyStats = async (): Promise<RemoveMyStatsResult> => {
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
    await optOutAndDeleteSnapshots(viewer.username);
  } catch (error) {
    console.error('Failed to remove maker stats', error);
    return { ok: false, error: 'db_error' };
  } finally {
    updateTag(LEADERBOARD_TAG);
  }

  return { ok: true };
};
