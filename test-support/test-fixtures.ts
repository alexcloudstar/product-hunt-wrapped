import type { TLeaderboardMaker } from '@/lib/leaderboard';
import type { TLaunch } from '@/lib/year-stats';

const DEFAULT_LAUNCH: TLaunch = {
  id: 'launch',
  name: 'Launch',
  tagline: 'tagline',
  slug: 'launch',
  url: 'https://example.com/launch',
  featuredAt: '2025-06-15T12:00:00Z',
  scheduledAt: null,
  createdAt: '2025-06-14T12:00:00Z',
  votesCount: 0,
  commentsCount: 0,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
};

const DEFAULT_MAKER: TLeaderboardMaker = {
  username: 'alex',
  name: 'Alex',
  avatarUrl: null,
  year: 2026,
  launches: 1,
  votesReceived: 100,
  comments: 10,
  numberOneCount: 0,
  bestDailyRank: null,
  bestYearlyRank: null,
};

export const buildLaunch = (overrides: Partial<TLaunch> = {}): TLaunch => ({
  ...DEFAULT_LAUNCH,
  ...overrides,
});

export const buildLaunchOn = (featuredAt: string, overrides: Partial<TLaunch> = {}): TLaunch =>
  buildLaunch({ id: featuredAt, featuredAt, createdAt: featuredAt, ...overrides });

export const buildMaker = (overrides: Partial<TLeaderboardMaker> = {}): TLeaderboardMaker => ({
  ...DEFAULT_MAKER,
  ...overrides,
});
