'use server';

import { eq } from 'drizzle-orm';

import { db, makers_table, wrap_snapshots } from '@/db';
import type { GetUserDataError } from '@/lib/ph-response';
import { deleteSession, getSessionToken } from '@/lib/session';
import { fetchViewerUsername } from '@/lib/viewer-username';

export type RemoveMyStatsResult =
  | { ok: true }
  | { ok: false; error: GetUserDataError | 'db_error' };

const optOutAndDeleteSnapshots = async (username: string): Promise<void> => {
  await db
    .insert(makers_table)
    .values({ username, leaderboard_opt_out: true })
    .onConflictDoUpdate({
      target: makers_table.username,
      set: { leaderboard_opt_out: true },
    });

  await db.delete(wrap_snapshots).where(eq(wrap_snapshots.username, username));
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
  }

  return { ok: true };
};
