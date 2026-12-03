import { PH_TIME_ZONE } from './year';

export type Launch = {
  id: string;
  name: string;
  tagline: string;
  slug: string;
  url: string;
  featuredAt: string | null;
  scheduledAt: string | null;
  createdAt: string;
  votesCount: number;
  commentsCount: number;
  dailyRank: number | null;
  weeklyRank: number | null;
  monthlyRank: number | null;
  yearlyRank: number | null;
  topics?: LaunchTopics;
};

export type LaunchTopics = { nodes: { name: string }[] };

export type YearStats = {
  year: number;
  launches: Launch[];
  launchCount: number;
  upvotesReceived: number;
  comments: number;
  numberOneCount: number;
  bestDailyRank: number | null;
  bestYearlyRank: number | null;
  bestLaunch: Launch | null;
};

const UNRANKED_SORT_VALUE = Number.POSITIVE_INFINITY;
const NUMBER_ONE_RANK = 1;

const yearFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: PH_TIME_ZONE,
  year: 'numeric',
});

export const getLaunchDate = (launch: Launch): string =>
  launch.featuredAt ?? launch.scheduledAt ?? launch.createdAt;

export function getLaunchYear(launch: Launch): number {
  return Number(yearFormatter.format(new Date(getLaunchDate(launch))));
}

const getSortableRank = (rank: number | null): number => rank ?? UNRANKED_SORT_VALUE;

export function compareLaunches(a: Launch, b: Launch): number {
  const rankA = getSortableRank(a.dailyRank);
  const rankB = getSortableRank(b.dailyRank);
  if (rankA !== rankB) return rankA < rankB ? -1 : 1;
  return b.votesCount - a.votesCount;
}

const getBestRank = (ranks: (number | null)[]): number | null => {
  const presentRanks = ranks.filter((rank): rank is number => rank !== null);
  return presentRanks.length > 0 ? Math.min(...presentRanks) : null;
};

export function getYearStats(launches: Launch[], year: number): YearStats {
  const yearLaunches = launches
    .filter((launch) => getLaunchYear(launch) === year)
    .sort(compareLaunches);

  return {
    year,
    launches: yearLaunches,
    launchCount: yearLaunches.length,
    upvotesReceived: yearLaunches.reduce((total, launch) => total + launch.votesCount, 0),
    comments: yearLaunches.reduce((total, launch) => total + launch.commentsCount, 0),
    numberOneCount: yearLaunches.filter((launch) => launch.dailyRank === NUMBER_ONE_RANK).length,
    bestDailyRank: getBestRank(yearLaunches.map((launch) => launch.dailyRank)),
    bestYearlyRank: getBestRank(yearLaunches.map((launch) => launch.yearlyRank)),
    bestLaunch: yearLaunches[0] ?? null,
  };
}
