import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  COMPARE_MUTED_TEXT_CLASS,
  MULTIPLIER_MIN_RATIO,
  TREND_TEXT_CLASS,
  compareToPreviousYear,
  compareYears,
  formatCountChange,
  formatUpvotesChange,
  getCompareLine,
  getHighlightMetrics,
} from './year-compare';
import { getYearStats, type Launch, type YearStats } from './year-stats';

const MIN_TEXT_ALPHA = 50;

const getWhiteAlphas = (className: string): number[] =>
  [...className.matchAll(/text-white\/(\d+)/g)].map((match) => Number(match[1]));

describe('compare slide text', () => {
  it('keeps muted and flat-trend text at white/50 or brighter on black', () => {
    const alphas = [
      ...getWhiteAlphas(COMPARE_MUTED_TEXT_CLASS),
      ...getWhiteAlphas(TREND_TEXT_CLASS.flat),
    ];
    assert.ok(alphas.length > 0);
    for (const alpha of alphas) assert.ok(alpha >= MIN_TEXT_ALPHA, `text-white/${alpha}`);
  });

  it('colours up and down trends differently', () => {
    assert.notEqual(TREND_TEXT_CLASS.up, TREND_TEXT_CLASS.down);
  });
});

const CURRENT_YEAR = 2026;
const PREVIOUS_YEAR = 2025;

const buildStats = (overrides: Partial<YearStats>): YearStats => ({
  year: CURRENT_YEAR,
  launches: [],
  launchCount: 1,
  upvotesReceived: 100,
  comments: 0,
  numberOneCount: 0,
  bestDailyRank: null,
  bestYearlyRank: null,
  bestLaunch: null,
  ...overrides,
});

const buildPrevious = (overrides: Partial<YearStats> = {}): YearStats =>
  buildStats({ year: PREVIOUS_YEAR, ...overrides });

describe('formatCountChange', () => {
  it('prefixes gains with a plus and pluralizes', () => {
    assert.equal(formatCountChange(3, 'launch', 'launches'), '+3 launches');
  });

  it('uses the singular for a gain of one', () => {
    assert.equal(formatCountChange(1, 'launch', 'launches'), '+1 launch');
  });

  it('uses a minus and the singular for a drop of one', () => {
    assert.equal(formatCountChange(-1, 'launch', 'launches'), '-1 launch');
  });

  it('uses a minus and the plural for bigger drops', () => {
    assert.equal(formatCountChange(-2, 'launch', 'launches'), '-2 launches');
  });

  it('says same when nothing changed', () => {
    assert.equal(formatCountChange(0, 'launch', 'launches'), 'same launches');
  });

  it('groups thousands', () => {
    assert.equal(formatCountChange(1200, 'upvote', 'upvotes'), '+1,200 upvotes');
  });
});

describe('formatUpvotesChange', () => {
  it('uses a multiplier at exactly the threshold', () => {
    assert.equal(MULTIPLIER_MIN_RATIO, 2);
    assert.equal(formatUpvotesChange(200, 100), '2x upvotes');
  });

  it('keeps one decimal in a multiplier', () => {
    assert.equal(formatUpvotesChange(210, 100), '2.1x upvotes');
  });

  it('drops a trailing zero from a multiplier', () => {
    assert.equal(formatUpvotesChange(300, 100), '3x upvotes');
  });

  it('uses a percentage gain just under the threshold', () => {
    assert.equal(formatUpvotesChange(199, 100), '+99% upvotes');
  });

  it('uses a percentage gain below the threshold', () => {
    assert.equal(formatUpvotesChange(140, 100), '+40% upvotes');
  });

  it('uses a percentage drop', () => {
    assert.equal(formatUpvotesChange(85, 100), '-15% upvotes');
  });

  it('shows a full drop when the year ended with no upvotes', () => {
    assert.equal(formatUpvotesChange(0, 100), '-100% upvotes');
  });

  it('says same when equal', () => {
    assert.equal(formatUpvotesChange(100, 100), 'same upvotes');
  });

  it('says same when the change rounds to zero percent', () => {
    assert.equal(formatUpvotesChange(1001, 1000), 'same upvotes');
  });

  it('shows an absolute gain when the previous year had no upvotes', () => {
    assert.equal(formatUpvotesChange(5, 0), '+5 upvotes');
  });

  it('says same when both years had no upvotes', () => {
    assert.equal(formatUpvotesChange(0, 0), 'same upvotes');
  });
});

describe('compareYears', () => {
  it('returns null when the previous year had no launches', () => {
    const previous = buildPrevious({ launchCount: 0, upvotesReceived: 0 });
    assert.equal(compareYears(buildStats({}), previous), null);
  });

  it('carries the previous year', () => {
    const comparison = compareYears(buildStats({}), buildPrevious());
    assert.equal(comparison?.previousYear, PREVIOUS_YEAR);
  });

  it('marks growth as up with a signed count', () => {
    const comparison = compareYears(
      buildStats({ launchCount: 5 }),
      buildPrevious({ launchCount: 2 })
    );
    assert.equal(comparison?.launches.trend, 'up');
    assert.equal(comparison?.launches.change, '+3 launches');
    assert.equal(comparison?.launches.value, '5');
  });

  it('marks a decrease as down', () => {
    const comparison = compareYears(
      buildStats({ launchCount: 1 }),
      buildPrevious({ launchCount: 2 })
    );
    assert.equal(comparison?.launches.trend, 'down');
    assert.equal(comparison?.launches.change, '-1 launch');
  });

  it('marks equal values as flat', () => {
    const comparison = compareYears(
      buildStats({ launchCount: 2, upvotesReceived: 50, numberOneCount: 1 }),
      buildPrevious({ launchCount: 2, upvotesReceived: 50, numberOneCount: 1 })
    );
    assert.equal(comparison?.launches.trend, 'flat');
    assert.equal(comparison?.upvotes.trend, 'flat');
    assert.equal(comparison?.numberOnes.trend, 'flat');
    assert.equal(comparison?.bestRank.trend, 'flat');
  });

  it('compares upvotes with the multiplier rule', () => {
    const comparison = compareYears(
      buildStats({ upvotesReceived: 210 }),
      buildPrevious({ upvotesReceived: 100 })
    );
    assert.equal(comparison?.upvotes.trend, 'up');
    assert.equal(comparison?.upvotes.change, '2.1x upvotes');
    assert.equal(comparison?.upvotes.value, '210');
  });

  it('marks an upvote drop as down', () => {
    const comparison = compareYears(
      buildStats({ upvotesReceived: 85 }),
      buildPrevious({ upvotesReceived: 100 })
    );
    assert.equal(comparison?.upvotes.trend, 'down');
    assert.equal(comparison?.upvotes.change, '-15% upvotes');
  });

  it('treats a rounded-to-zero upvote change as flat', () => {
    const comparison = compareYears(
      buildStats({ upvotesReceived: 1001 }),
      buildPrevious({ upvotesReceived: 1000 })
    );
    assert.equal(comparison?.upvotes.trend, 'flat');
  });

  it('compares number one finishes as counts', () => {
    const comparison = compareYears(
      buildStats({ numberOneCount: 2 }),
      buildPrevious({ numberOneCount: 0 })
    );
    assert.equal(comparison?.numberOnes.trend, 'up');
    assert.equal(comparison?.numberOnes.change, '+2 #1 finishes');
    assert.equal(comparison?.numberOnes.value, '2');
  });

  it('treats a lower best rank as an improvement', () => {
    const comparison = compareYears(
      buildStats({ bestDailyRank: 3 }),
      buildPrevious({ bestDailyRank: 10 })
    );
    assert.equal(comparison?.bestRank.trend, 'up');
    assert.equal(comparison?.bestRank.change, 'up 7 places');
    assert.equal(comparison?.bestRank.value, '#3');
  });

  it('uses the singular for a one place move', () => {
    const comparison = compareYears(
      buildStats({ bestDailyRank: 9 }),
      buildPrevious({ bestDailyRank: 8 })
    );
    assert.equal(comparison?.bestRank.change, 'down 1 place');
  });

  it('treats a higher best rank as a decline', () => {
    const comparison = compareYears(
      buildStats({ bestDailyRank: 12 }),
      buildPrevious({ bestDailyRank: 4 })
    );
    assert.equal(comparison?.bestRank.trend, 'down');
    assert.equal(comparison?.bestRank.change, 'down 8 places');
  });

  it('marks the same best rank as flat', () => {
    const comparison = compareYears(
      buildStats({ bestDailyRank: 4 }),
      buildPrevious({ bestDailyRank: 4 })
    );
    assert.equal(comparison?.bestRank.trend, 'flat');
    assert.equal(comparison?.bestRank.change, 'same best day');
  });

  it('counts a first rank as up when the previous year had none', () => {
    const comparison = compareYears(
      buildStats({ bestDailyRank: 6 }),
      buildPrevious({ bestDailyRank: null })
    );
    assert.equal(comparison?.bestRank.trend, 'up');
    assert.equal(comparison?.bestRank.change, 'newly ranked');
    assert.equal(comparison?.bestRank.value, '#6');
  });

  it('counts a lost rank as down when this year has none', () => {
    const comparison = compareYears(
      buildStats({ bestDailyRank: null }),
      buildPrevious({ bestDailyRank: 6 })
    );
    assert.equal(comparison?.bestRank.trend, 'down');
    assert.equal(comparison?.bestRank.change, 'unranked');
    assert.equal(comparison?.bestRank.value, '-');
  });

  it('is flat with no rank on either side', () => {
    const comparison = compareYears(buildStats({}), buildPrevious());
    assert.equal(comparison?.bestRank.trend, 'flat');
    assert.equal(comparison?.bestRank.change, 'no daily rank');
    assert.equal(comparison?.bestRank.value, '-');
  });
});

describe('compareToPreviousYear', () => {
  const buildLaunch = (featuredAt: string, votesCount: number): Launch => ({
    id: featuredAt,
    name: 'Launch',
    tagline: 'tagline',
    slug: 'launch',
    url: 'https://example.com',
    featuredAt,
    scheduledAt: null,
    createdAt: featuredAt,
    votesCount,
    commentsCount: 0,
    dailyRank: null,
    weeklyRank: null,
    monthlyRank: null,
    yearlyRank: null,
  });

  it('compares a year with the calendar year before it', () => {
    const launches = [
      buildLaunch('2025-06-15T12:00:00Z', 100),
      buildLaunch('2026-06-15T12:00:00Z', 150),
      buildLaunch('2026-07-15T12:00:00Z', 60),
    ];
    const comparison = compareToPreviousYear(
      launches,
      getYearStats(launches, CURRENT_YEAR)
    );
    assert.equal(comparison?.previousYear, PREVIOUS_YEAR);
    assert.equal(comparison?.launches.change, '+1 launch');
    assert.equal(comparison?.upvotes.change, '2.1x upvotes');
  });

  it('is null when the year before has no launches', () => {
    const launches = [buildLaunch('2026-06-15T12:00:00Z', 150)];
    assert.equal(
      compareToPreviousYear(launches, getYearStats(launches, CURRENT_YEAR)),
      null
    );
  });
});

describe('getCompareLine', () => {
  it('joins launches and upvotes and names the previous year', () => {
    const comparison = compareYears(
      buildStats({ launchCount: 5, upvotesReceived: 210 }),
      buildPrevious({ launchCount: 2, upvotesReceived: 100 })
    );
    assert.ok(comparison);
    assert.equal(getCompareLine(comparison), '+3 launches · 2.1x upvotes vs 2025');
  });

  it('reads sensibly for declines', () => {
    const comparison = compareYears(
      buildStats({ launchCount: 1, upvotesReceived: 85 }),
      buildPrevious({ launchCount: 2, upvotesReceived: 100 })
    );
    assert.ok(comparison);
    assert.equal(getCompareLine(comparison), '-1 launch · -15% upvotes vs 2025');
  });
});

describe('getHighlightMetrics', () => {
  it('picks launches, upvotes and best rank when a rank exists', () => {
    const comparison = compareYears(
      buildStats({ bestDailyRank: 2 }),
      buildPrevious({ bestDailyRank: 5 })
    );
    assert.ok(comparison);
    assert.deepEqual(
      getHighlightMetrics(comparison).map((metric) => metric.label),
      ['Launches', 'Upvotes', 'Best day']
    );
  });

  it('falls back to number one finishes when neither year has a rank', () => {
    const comparison = compareYears(buildStats({}), buildPrevious());
    assert.ok(comparison);
    assert.deepEqual(
      getHighlightMetrics(comparison).map((metric) => metric.label),
      ['Launches', 'Upvotes', '#1 finishes']
    );
  });
});
