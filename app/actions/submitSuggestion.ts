'use server';

import { revalidatePath } from 'next/cache';

import { db } from '@/db';
import { getRequestClientHash } from '@/lib/request-client-hash';
import { ROADMAP_PATH } from '@/lib/roadmap';
import {
  buildSuggestionCode,
  MAX_CODE_ATTEMPTS,
  SUGGESTION_LIMIT_PER_WINDOW,
  SUGGESTION_WINDOW_HOURS,
  validateSuggestionTitle,
  type TSuggestionResult,
} from '@/lib/roadmap-guard';
import {
  readSuggestionOutcome,
  SUGGESTION_LOCK_NAMESPACE,
  type TSuggestionOutcome,
} from '@/lib/roadmap-write-outcome';

const READ_COMMITTED = 'ReadCommitted';

async function insertWithinLimit(
  title: string,
  code: string,
  authorHash: string,
): Promise<TSuggestionOutcome> {
  const [, rows] = await db.$client.transaction(
    txn => [
      txn`SELECT pg_advisory_xact_lock(${SUGGESTION_LOCK_NAMESPACE}::int, hashtext(${authorHash}::text))`,
      txn`
        WITH recent AS (
          SELECT count(*)::int AS total
          FROM suggestions
          WHERE author_hash = ${authorHash}
            AND created_at > now() - make_interval(hours => ${SUGGESTION_WINDOW_HOURS}::int)
        ),
        inserted AS (
          INSERT INTO suggestions (title, code, author_hash)
          SELECT ${title}, ${code}, ${authorHash}
          FROM recent
          WHERE recent.total < ${SUGGESTION_LIMIT_PER_WINDOW}::int
          ON CONFLICT (code) DO NOTHING
          RETURNING code
        )
        SELECT recent.total, (SELECT code FROM inserted) AS code
        FROM recent
      `,
    ],
    { isolationLevel: READ_COMMITTED },
  );
  return readSuggestionOutcome(rows, SUGGESTION_LIMIT_PER_WINDOW);
}

async function insertWithUniqueCode(
  title: string,
  authorHash: string,
): Promise<TSuggestionOutcome> {
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const outcome = await insertWithinLimit(title, buildSuggestionCode(title), authorHash);
    if (outcome.kind !== 'code_taken') {
      return outcome;
    }
  }
  return { kind: 'code_taken' };
}

export async function submitSuggestion(input: unknown): Promise<TSuggestionResult> {
  const validation = validateSuggestionTitle(input);
  if (!validation.ok) {
    return validation;
  }

  try {
    const authorHash = await getRequestClientHash();
    if (!authorHash) {
      console.error('SUGGESTION_FAILURE // no trusted client IP on the request');
      return { ok: false, error: 'server_error' };
    }

    const outcome = await insertWithUniqueCode(validation.title, authorHash);
    if (outcome.kind === 'rate_limited') {
      return { ok: false, error: 'rate_limited' };
    }
    if (outcome.kind === 'code_taken') {
      console.error('SUGGESTION_FAILURE // code collided on every attempt');
      return { ok: false, error: 'server_error' };
    }

    revalidatePath(ROADMAP_PATH);
    return { ok: true, code: outcome.code };
  } catch (error) {
    console.error('SUGGESTION_FAILURE //', error);
    return { ok: false, error: 'server_error' };
  }
}
