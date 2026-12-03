import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getBestLaunchIds, getProfileYears } from './profile-years';
import type { Launch } from './year-stats';

const CURRENT_YEAR = 2026;

function buildLaunch(overrides: Partial<Launch>): Launch {
  return {
    id: 'launch',
    name: 'Launch',
    tagline: 'tagline',
    slug: 'launch',
    url: 'https://example.com',
    featuredAt: '2025-06-15T12:00:00Z',
    scheduledAt: null,
    createdAt: '2025-06-14T12:00:00Z',
    votesCount: 0,
    commentsCount: 0,
    dailyRank: null,
    weeklyRank: null,
    monthlyRank: null,
    yearlyRank: null,
    ...overrides,
  };
}

describe('getProfileYears', () => {
  it('returns only the current year when there are no launches', () => {
    assert.deepEqual(getProfileYears([], CURRENT_YEAR), [CURRENT_YEAR]);
  });

  it('lists launch years and the current year, newest first, without duplicates', () => {
    const launches = [
      buildLaunch({ id: 'a', featuredAt: '2024-06-15T12:00:00Z' }),
      buildLaunch({ id: 'b', featuredAt: '2025-03-15T12:00:00Z' }),
      buildLaunch({ id: 'c', featuredAt: '2025-09-15T12:00:00Z' }),
    ];
    assert.deepEqual(getProfileYears(launches, CURRENT_YEAR), [2026, 2025, 2024]);
  });

  it('does not duplicate the current year when a launch falls in it', () => {
    const launches = [buildLaunch({ id: 'a', featuredAt: '2026-02-15T12:00:00Z' })];
    assert.deepEqual(getProfileYears(launches, CURRENT_YEAR), [2026]);
  });

  it('ignores launches after the current year', () => {
    const launches = [
      buildLaunch({ id: 'a', featuredAt: '2025-06-15T12:00:00Z' }),
      buildLaunch({ id: 'b', featuredAt: '2027-01-15T12:00:00Z' }),
    ];
    assert.deepEqual(getProfileYears(launches, CURRENT_YEAR), [2026, 2025]);
  });
});

describe('getBestLaunchIds', () => {
  it('returns the best launch id for each year that has launches', () => {
    const launches = [
      buildLaunch({ id: 'low-2025', featuredAt: '2025-03-15T12:00:00Z', votesCount: 5 }),
      buildLaunch({
        id: 'ranked-2025',
        featuredAt: '2025-04-15T12:00:00Z',
        votesCount: 1,
        dailyRank: 2,
      }),
      buildLaunch({ id: 'only-2024', featuredAt: '2024-04-15T12:00:00Z' }),
    ];
    assert.deepEqual(getBestLaunchIds(launches, [2026, 2025, 2024]), ['ranked-2025', 'only-2024']);
  });

  it('returns an empty list when no year has launches', () => {
    assert.deepEqual(getBestLaunchIds([], [CURRENT_YEAR]), []);
  });
});
