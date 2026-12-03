import type { MetadataRoute } from 'next';

import { includeYear, type LeaderboardYear } from './leaderboard';
import { getLeaderboardYearPath } from './leaderboard-links';
import { ROADMAP_PATH } from './roadmap';
import { SITE_ROOT_PATH, toAbsoluteUrl } from './site-url';
import { WRAP_YEAR } from './year';

export const getSitemapYears = (rows: LeaderboardYear[]): number[] =>
  includeYear(rows, WRAP_YEAR).map((row) => row.year);

export const getSitemapEntries = (years: number[], siteUrl: URL): MetadataRoute.Sitemap =>
  [SITE_ROOT_PATH, ROADMAP_PATH, ...years.map(getLeaderboardYearPath)].map((path) => ({
    url: toAbsoluteUrl(path, siteUrl),
  }));
