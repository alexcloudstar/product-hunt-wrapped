'use server';

import { and, eq, isNull, sql } from 'drizzle-orm';

import { db, wrap_snapshots } from '@/db';
import { isRevealableYear } from '@/lib/reveal';
import { writeLeaderboardAsViewer } from '@/lib/server/viewer';
import type { TViewerWriteResult } from '@/lib/viewer-write';
import { WRAP_YEAR } from '@/lib/year';

type TRevealYearResult = TViewerWriteResult | { ok: false; error: 'invalid_year' };

const REVEAL_FAILED_MESSAGE = 'Failed to reveal wrap year';

const markYearRevealed = async (username: string, year: number): Promise<void> => {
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

export const revealYear = async (year: number): Promise<TRevealYearResult> => {
  if (!isRevealableYear(year, WRAP_YEAR)) {
    return { ok: false, error: 'invalid_year' };
  }
  return writeLeaderboardAsViewer(
    username => markYearRevealed(username, year),
    REVEAL_FAILED_MESSAGE,
  );
};
