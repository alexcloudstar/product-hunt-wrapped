'use server';

import { and, count, eq, gt, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/db';
import { upvotes } from '@/db/schema';
import { getRequestClientHash } from '@/lib/request-client-hash';
import { ROADMAP_PATH } from '@/lib/roadmap';
import {
  FOREIGN_KEY_VIOLATION,
  hasPostgresErrorCode,
  isOverLimit,
  isUuid,
  VOTE_LIMIT_PER_WINDOW,
  VOTE_WINDOW_HOURS,
  type VoteResult,
} from '@/lib/roadmap-guard';

async function countRecentVotes(voterHash: string): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(upvotes)
    .where(
      and(
        eq(upvotes.voterHash, voterHash),
        gt(upvotes.createdAt, sql`now() - make_interval(hours => ${VOTE_WINDOW_HOURS})`),
      ),
    );
  return row?.total ?? 0;
}

export async function addUpvote(suggestionId: unknown): Promise<VoteResult> {
  if (!isUuid(suggestionId)) {
    return { ok: false, reason: 'invalid_suggestion' };
  }

  try {
    const voterHash = await getRequestClientHash();

    if (isOverLimit(await countRecentVotes(voterHash), VOTE_LIMIT_PER_WINDOW)) {
      return { ok: false, reason: 'rate_limited' };
    }

    const inserted = await db
      .insert(upvotes)
      .values({ suggestionId, voterHash })
      .onConflictDoNothing({ target: [upvotes.suggestionId, upvotes.voterHash] })
      .returning({ id: upvotes.id });

    if (inserted.length === 0) {
      return { ok: false, reason: 'already_voted' };
    }

    revalidatePath(ROADMAP_PATH);
    return { ok: true };
  } catch (error) {
    if (hasPostgresErrorCode(error, FOREIGN_KEY_VIOLATION)) {
      return { ok: false, reason: 'invalid_suggestion' };
    }
    console.error('VOTE_FAILURE //', error);
    return { ok: false, reason: 'server_error' };
  }
}
