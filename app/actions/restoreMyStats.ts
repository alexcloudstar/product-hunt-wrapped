'use server';

import { eq } from 'drizzle-orm';

import { db, makers_table } from '@/db';
import { writeLeaderboardAsViewer } from '@/lib/server/viewer';
import type { TViewerWriteResult } from '@/lib/viewer-write';

type TRestoreMyStatsResult = TViewerWriteResult;

const RESTORE_FAILED_MESSAGE = 'Failed to restore maker stats';

const optBackIn = async (username: string): Promise<void> => {
  await db
    .update(makers_table)
    .set({ leaderboard_opt_out: false })
    .where(eq(makers_table.username, username));
};

export const restoreMyStats = async (): Promise<TRestoreMyStatsResult> =>
  writeLeaderboardAsViewer(optBackIn, RESTORE_FAILED_MESSAGE);
