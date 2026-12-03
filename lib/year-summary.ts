import type { YearStats } from './year-stats';

export type YearSummary = {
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
  stats: YearStats,
  bestLaunchThumbnailUrl: string | null
): YearSummary {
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
