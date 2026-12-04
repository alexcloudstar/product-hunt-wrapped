import type { MetadataRoute } from 'next';

import { getLeaderboardYears } from '@/lib/server/leaderboard-data';
import { getSitemapEntries, getSitemapYears } from '@/lib/sitemap';
import { getSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const years = getSitemapYears(await getLeaderboardYears());
  return getSitemapEntries(years, getSiteUrl());
}
