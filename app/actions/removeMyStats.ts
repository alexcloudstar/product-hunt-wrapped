'use server';

import { eq } from 'drizzle-orm';

import { db, makers_table, wrap_snapshots } from '@/db';
import { writeLeaderboardAsViewer } from '@/lib/server/viewer';
import type { TViewerWriteResult } from '@/lib/viewer-write';

type TRemoveMyStatsResult = TViewerWriteResult;

const REMOVE_FAILED_MESSAGE = 'Failed to remove maker stats';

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

export const removeMyStats = async (): Promise<TRemoveMyStatsResult> =>
  writeLeaderboardAsViewer(optOutAndDeleteSnapshots, REMOVE_FAILED_MESSAGE);
