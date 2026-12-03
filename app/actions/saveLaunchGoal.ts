'use server';

import { and, eq, exists, not } from 'drizzle-orm';

import { db, makers_table, wrap_snapshots } from '@/db';
import {
  classifyGoalWrite,
  parseLaunchGoal,
  type GoalWriteOutcome,
  type SaveLaunchGoalError,
} from '@/lib/launch-goal';
import { deleteSession, getSessionToken } from '@/lib/session';
import { fetchViewerUsername } from '@/lib/viewer-username';
import { WRAP_YEAR } from '@/lib/year';

export type SaveLaunchGoalResult =
  | { ok: true; goal: number }
  | { ok: false; error: Exclude<SaveLaunchGoalError, 'thrown'> };

const buildOptOutRead = (username: string) =>
  db
    .select({ isOptedOut: makers_table.leaderboard_opt_out })
    .from(makers_table)
    .where(eq(makers_table.username, username))
    .limit(1);

const buildGoalUpdate = (username: string, goal: number) => {
  const optedOutMaker = db
    .select({ id: makers_table.id })
    .from(makers_table)
    .where(
      and(eq(makers_table.username, username), eq(makers_table.leaderboard_opt_out, true)),
    );

  return db
    .update(wrap_snapshots)
    .set({ launchGoal: goal })
    .where(
      and(
        eq(wrap_snapshots.username, username),
        eq(wrap_snapshots.year, WRAP_YEAR),
        not(exists(optedOutMaker)),
      ),
    )
    .returning({ id: wrap_snapshots.id });
};

const writeLaunchGoal = async (username: string, goal: number): Promise<GoalWriteOutcome> => {
  const [[maker], updatedRows] = await db.batch([
    buildOptOutRead(username),
    buildGoalUpdate(username, goal),
  ]);

  return classifyGoalWrite({
    isOptedOut: maker?.isOptedOut ?? false,
    updatedCount: updatedRows.length,
  });
};

export const saveLaunchGoal = async (goal: unknown): Promise<SaveLaunchGoalResult> => {
  const validGoal = parseLaunchGoal(goal);

  if (validGoal === null) {
    return { ok: false, error: 'invalid_goal' };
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

  let outcome: GoalWriteOutcome;
  try {
    outcome = await writeLaunchGoal(viewer.username, validGoal);
  } catch (error) {
    console.error('Failed to save launch goal', error);
    return { ok: false, error: 'db_error' };
  }

  return outcome === 'saved' ? { ok: true, goal: validGoal } : { ok: false, error: outcome };
};
