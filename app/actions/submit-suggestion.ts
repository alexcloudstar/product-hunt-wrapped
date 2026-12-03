'use server';

import { and, count, eq, gt, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/db';
import { suggestions } from '@/db/schema';
import { getRequestClientHash } from '@/lib/request-client-hash';
import { ROADMAP_PATH } from '@/lib/roadmap';
import {
  buildSuggestionCode,
  isOverLimit,
  MAX_CODE_ATTEMPTS,
  SUGGESTION_LIMIT_PER_WINDOW,
  SUGGESTION_WINDOW_HOURS,
  validateSuggestionTitle,
  type SuggestionResult,
} from '@/lib/roadmap-guard';

async function countRecentSuggestions(authorHash: string): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(suggestions)
    .where(
      and(
        eq(suggestions.authorHash, authorHash),
        gt(
          suggestions.createdAt,
          sql`now() - make_interval(hours => ${SUGGESTION_WINDOW_HOURS})`,
        ),
      ),
    );
  return row?.total ?? 0;
}

async function insertWithUniqueCode(title: string, authorHash: string): Promise<string | null> {
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const inserted = await db
      .insert(suggestions)
      .values({ title, code: buildSuggestionCode(title), authorHash })
      .onConflictDoNothing({ target: suggestions.code })
      .returning({ code: suggestions.code });

    if (inserted[0]) {
      return inserted[0].code;
    }
  }
  return null;
}

export async function submitSuggestion(input: unknown): Promise<SuggestionResult> {
  const validation = validateSuggestionTitle(input);
  if (!validation.ok) {
    return validation;
  }

  try {
    const authorHash = await getRequestClientHash();

    if (isOverLimit(await countRecentSuggestions(authorHash), SUGGESTION_LIMIT_PER_WINDOW)) {
      return { ok: false, reason: 'rate_limited' };
    }

    const code = await insertWithUniqueCode(validation.title, authorHash);
    if (!code) {
      console.error('SUGGESTION_FAILURE // code collided on every attempt');
      return { ok: false, reason: 'server_error' };
    }

    revalidatePath(ROADMAP_PATH);
    return { ok: true, code };
  } catch (error) {
    console.error('SUGGESTION_FAILURE //', error);
    return { ok: false, reason: 'server_error' };
  }
}
