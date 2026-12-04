import type { TYearStats } from './year-stats';

export type TYearSummary = {
  year: number;
  launches: number;
  upvotes: number;
  comments: number;
  numberOneCount: number;
  bestDailyRank: number | null;
  bestYearlyRank: number | null;
  bestLaunchThumbnailUrl: string | null;
};

export function summarizeYearStats(
  stats: TYearStats,
  bestLaunchThumbnailUrl: string | null,
): TYearSummary {
  return {
    year: stats.year,
    launches: stats.launchCount,
    upvotes: stats.upvotesReceived,
    comments: stats.comments,
    numberOneCount: stats.numberOneCount,
    bestDailyRank: stats.bestDailyRank,
    bestYearlyRank: stats.bestYearlyRank,
    bestLaunchThumbnailUrl,
  };
}
