import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getProfileView, getUnlockedYears } from './profile-view';
import type { TLaunch } from './year-stats';

const CURRENT_YEAR = 2026;

const launches: TLaunch[] = [
  {
    id: 'now',
    name: 'Launch',
    tagline: 'tagline',
    slug: 'launch',
    url: 'https://example.com',
    featuredAt: '2026-04-10T12:00:00Z',
    scheduledAt: null,
    createdAt: '2026-04-09T12:00:00Z',
    votesCount: 50,
    commentsCount: 0,
    dailyRank: null,
    weeklyRank: null,
    monthlyRank: null,
    yearlyRank: null,
  },
];

const getCurrentYearModel = (unlockedYears: number[]) =>
  getProfileView({
    launches,
    currentYear: CURRENT_YEAR,
    thumbnails: {},
    revealedYears: unlockedYears,
  }).find(model => model.isCurrentYear);

describe('getUnlockedYears', () => {
  it('unlocks the current year on a fresh visit when it was revealed and saved', () => {
    const currentModel = getCurrentYearModel(getUnlockedYears([], [CURRENT_YEAR]));

    assert.equal(currentModel?.isTeased, false);
    assert.notEqual(currentModel?.persona, null);
  });

  it('unlocks the current year when it was finished in this session', () => {
    const currentModel = getCurrentYearModel(getUnlockedYears([CURRENT_YEAR], []));

    assert.equal(currentModel?.isTeased, false);
  });

  it('keeps the current year teased when it was neither finished nor revealed', () => {
    const currentModel = getCurrentYearModel(getUnlockedYears([], []));

    assert.equal(currentModel?.isTeased, true);
    assert.equal(currentModel?.persona, null);
  });
});
