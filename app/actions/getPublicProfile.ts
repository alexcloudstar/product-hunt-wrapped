import { eq, sql } from 'drizzle-orm';

import { db, makers_table, wrap_snapshots } from '@/db';
import {
  buildPublicProfile,
  normalizeUsername,
  type PublicProfileResult,
} from '@/lib/public-profile';
import { WRAP_YEAR } from '@/lib/year';

const NOT_FOUND: PublicProfileResult = { status: 'not_found' };

export async function getPublicProfile(rawUsername: string): Promise<PublicProfileResult> {
  const username = normalizeUsername(rawUsername);
  if (!username) return NOT_FOUND;

  const [maker] = await db
    .select({
      username: makers_table.username,
      optedOut: makers_table.leaderboard_opt_out,
      publicConsentAt: makers_table.public_consent_at,
    })
    .from(makers_table)
    .where(sql`lower(${makers_table.username}) = ${username}`)
    .limit(1);
  if (!maker) return NOT_FOUND;

  const rows = await db
    .select({
      year: wrap_snapshots.year,
      launches: wrap_snapshots.launches,
      votesReceived: wrap_snapshots.votesReceived,
      comments: wrap_snapshots.comments,
      numberOneCount: wrap_snapshots.numberOneCount,
      bestDailyRank: wrap_snapshots.bestDailyRank,
      bestYearlyRank: wrap_snapshots.bestYearlyRank,
      name: wrap_snapshots.name,
      headline: wrap_snapshots.headline,
      avatarUrl: wrap_snapshots.avatarUrl,
      bestLaunchThumbnailUrl: wrap_snapshots.bestLaunchThumbnailUrl,
      revealedAt: wrap_snapshots.revealedAt,
    })
    .from(wrap_snapshots)
    .where(eq(wrap_snapshots.username, maker.username));

  return buildPublicProfile({
    username: maker.username,
    maker,
    rows,
    currentYear: WRAP_YEAR,
  });
}
