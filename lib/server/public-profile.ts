import 'server-only';

import { eq, sql } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';

import { db, makers_table, wrap_snapshots } from '@/db';
import {
  buildPublicProfile,
  normalizeUsername,
  type TPublicProfileResult,
} from '@/lib/public-profile';
import { LEADERBOARD_CACHE_OPTIONS } from '@/lib/server/leaderboard-data';
import { PUBLIC_SNAPSHOT_COLUMNS } from '@/lib/server/snapshot-columns';
import { WRAP_YEAR } from '@/lib/year';

const NOT_FOUND: TPublicProfileResult = { status: 'not_found' };
const PUBLIC_PROFILE_CACHE_KEY = 'public-profile';

const loadPublicProfile = async (username: string): Promise<TPublicProfileResult> => {
  const [maker] = await db
    .select({
      username: makers_table.username,
      hasOptedOut: makers_table.leaderboard_opt_out,
      publicConsentAt: makers_table.public_consent_at,
    })
    .from(makers_table)
    .where(sql`lower(${makers_table.username}) = ${username}`)
    .limit(1);
  if (!maker) return NOT_FOUND;

  const rows = await db
    .select(PUBLIC_SNAPSHOT_COLUMNS)
    .from(wrap_snapshots)
    .where(eq(wrap_snapshots.username, maker.username));

  return buildPublicProfile({
    username: maker.username,
    maker,
    rows,
    currentYear: WRAP_YEAR,
  });
};

const getCachedPublicProfile = unstable_cache(
  loadPublicProfile,
  [PUBLIC_PROFILE_CACHE_KEY],
  LEADERBOARD_CACHE_OPTIONS,
);

export async function getPublicProfile(rawUsername: string): Promise<TPublicProfileResult> {
  const username = normalizeUsername(rawUsername);
  if (!username) return NOT_FOUND;
  return getCachedPublicProfile(username);
}
