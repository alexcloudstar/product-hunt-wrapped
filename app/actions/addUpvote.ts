'use server';

import { revalidatePath } from 'next/cache';

import { db } from '@/db';
import { getRequestClientHash } from '@/lib/request-client-hash';
import { ROADMAP_PATH } from '@/lib/roadmap';
import {
  FOREIGN_KEY_VIOLATION,
  hasPostgresErrorCode,
  isUuid,
  VOTE_LIMIT_PER_WINDOW,
  VOTE_WINDOW_HOURS,
  type TVoteResult,
} from '@/lib/roadmap-guard';
import {
  readVoteOutcome,
  VOTE_LOCK_NAMESPACE,
  type TVoteOutcome,
} from '@/lib/roadmap-write-outcome';

const READ_COMMITTED = 'ReadCommitted';

async function insertVoteWithinLimit(
  suggestionId: string,
  voterHash: string,
): Promise<TVoteOutcome> {
  const [, rows] = await db.$client.transaction(
    txn => [
      txn`SELECT pg_advisory_xact_lock(${VOTE_LOCK_NAMESPACE}::int, hashtext(${voterHash}::text))`,
      txn`
        WITH recent AS (
          SELECT count(*)::int AS total
          FROM upvotes
          WHERE voter_hash = ${voterHash}
            AND created_at > now() - make_interval(hours => ${VOTE_WINDOW_HOURS}::int)
        ),
        inserted AS (
          INSERT INTO upvotes (suggestion_id, voter_hash)
          SELECT ${suggestionId}::uuid, ${voterHash}
          FROM recent
          WHERE recent.total < ${VOTE_LIMIT_PER_WINDOW}::int
          ON CONFLICT (suggestion_id, voter_hash) DO NOTHING
          RETURNING id
        )
        SELECT recent.total, (SELECT id FROM inserted) AS id
        FROM recent
      `,
    ],
    { isolationLevel: READ_COMMITTED },
  );
  return readVoteOutcome(rows, VOTE_LIMIT_PER_WINDOW);
}

export async function addUpvote(suggestionId: unknown): Promise<TVoteResult> {
  if (!isUuid(suggestionId)) {
    return { ok: false, error: 'invalid_suggestion' };
  }

  try {
    const voterHash = await getRequestClientHash();
    if (!voterHash) {
      console.error('VOTE_FAILURE // no trusted client IP on the request');
      return { ok: false, error: 'server_error' };
    }

    const outcome = await insertVoteWithinLimit(suggestionId, voterHash);
    if (outcome !== 'inserted') {
      return { ok: false, error: outcome };
    }

    revalidatePath(ROADMAP_PATH);
    return { ok: true };
  } catch (error) {
    if (hasPostgresErrorCode(error, FOREIGN_KEY_VIOLATION)) {
      return { ok: false, error: 'invalid_suggestion' };
    }
    console.error('VOTE_FAILURE //', error);
    return { ok: false, error: 'server_error' };
  }
}
