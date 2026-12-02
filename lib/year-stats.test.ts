import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareLaunches, getLaunchYear, getYearStats, type Launch } from './year-stats';

const makeLaunch = (overrides: Partial<Launch> = {}): Launch => ({
  id: 'launch-id',
  name: 'Launch',
  tagline: 'A tagline',
  slug: 'launch',
  url: 'https://www.producthunt.com/posts/launch',
  featuredAt: '2026-06-15T07:01:00Z',
  scheduledAt: null,
  createdAt: '2026-06-14T12:00:00Z',
  votesCount: 0,
  commentsCount: 0,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
  ...overrides,
});

test('a launch featured at Dec 31 23:30 Pacific counts in 2026', () => {
  assert.equal(getLaunchYear(makeLaunch({ featuredAt: '2027-01-01T07:30:00Z' })), 2026);
});

test('a launch featured at Jan 1 00:30 Pacific counts in 2027', () => {
  assert.equal(getLaunchYear(makeLaunch({ featuredAt: '2027-01-01T08:30:00Z' })), 2027);
});

test('year falls back to scheduledAt when featuredAt is null', () => {
  assert.equal(
    getLaunchYear(makeLaunch({ featuredAt: null, scheduledAt: '2026-05-01T07:01:00Z' })),
    2026
  );
});

test('year falls back to createdAt when featuredAt and scheduledAt are null', () => {
  assert.equal(
    getLaunchYear(
      makeLaunch({ featuredAt: null, scheduledAt: null, createdAt: '2025-03-03T12:00:00Z' })
    ),
    2025
  );
});

test('a better daily rank sorts first', () => {
  const better = makeLaunch({ dailyRank: 1 });
  const worse = makeLaunch({ dailyRank: 3 });
  assert.ok(compareLaunches(better, worse) < 0);
  assert.ok(compareLaunches(worse, better) > 0);
});

test('equal daily rank is broken by more votes', () => {
  const popular = makeLaunch({ dailyRank: 2, votesCount: 500 });
  const quiet = makeLaunch({ dailyRank: 2, votesCount: 200 });
  assert.ok(compareLaunches(popular, quiet) < 0);
  assert.ok(compareLaunches(quiet, popular) > 0);
});

test('a ranked launch beats an unranked one', () => {
  const ranked = makeLaunch({ dailyRank: 9, votesCount: 1 });
  const unranked = makeLaunch({ dailyRank: null, votesCount: 1000 });
  assert.ok(compareLaunches(ranked, unranked) < 0);
  assert.ok(compareLaunches(unranked, ranked) > 0);
});

test('two unranked launches sort by more votes first', () => {
  const popular = makeLaunch({ dailyRank: null, votesCount: 90 });
  const quiet = makeLaunch({ dailyRank: null, votesCount: 10 });
  assert.ok(compareLaunches(popular, quiet) < 0);
  assert.ok(compareLaunches(quiet, popular) > 0);
});

test('getYearStats totals only the requested year', () => {
  const launches = [
    makeLaunch({
      id: 'a',
      featuredAt: '2025-06-15T12:00:00Z',
      votesCount: 10,
      commentsCount: 1,
      dailyRank: null,
      yearlyRank: 50,
    }),
    makeLaunch({
      id: 'b',
      featuredAt: '2026-06-15T12:00:00Z',
      votesCount: 20,
      commentsCount: 2,
      dailyRank: 1,
      yearlyRank: null,
    }),
    makeLaunch({
      id: 'c',
      featuredAt: '2026-07-15T12:00:00Z',
      votesCount: 30,
      commentsCount: 3,
      dailyRank: 4,
      yearlyRank: 7,
    }),
  ];
  const stats = getYearStats(launches, 2026);
  assert.equal(stats.year, 2026);
  assert.equal(stats.launchCount, 2);
  assert.equal(stats.upvotesReceived, 50);
  assert.equal(stats.comments, 5);
  assert.equal(stats.numberOneCount, 1);
  assert.equal(stats.bestDailyRank, 1);
  assert.equal(stats.bestYearlyRank, 7);
  assert.equal(stats.bestLaunch?.dailyRank, 1);
  assert.equal(stats.launches[0].dailyRank, 1);
  assert.equal(stats.launches.length, 2);
});

test('a year with no launches yields empty stats', () => {
  const stats = getYearStats([makeLaunch({ featuredAt: '2025-06-15T12:00:00Z' })], 2026);
  assert.equal(stats.launchCount, 0);
  assert.equal(stats.upvotesReceived, 0);
  assert.equal(stats.comments, 0);
  assert.equal(stats.numberOneCount, 0);
  assert.equal(stats.bestLaunch, null);
  assert.equal(stats.bestDailyRank, null);
  assert.equal(stats.bestYearlyRank, null);
  assert.deepEqual(stats.launches, []);
});

test('with every rank null the most upvoted launch is the best launch', () => {
  const launches = [
    makeLaunch({ id: 'low', votesCount: 5 }),
    makeLaunch({ id: 'high', votesCount: 80 }),
    makeLaunch({ id: 'mid', votesCount: 40 }),
  ];
  const stats = getYearStats(launches, 2026);
  assert.equal(stats.bestLaunch?.id, 'high');
  assert.equal(stats.bestDailyRank, null);
  assert.equal(stats.bestYearlyRank, null);
  assert.deepEqual(
    stats.launches.map((launch) => launch.id),
    ['high', 'mid', 'low']
  );
});
