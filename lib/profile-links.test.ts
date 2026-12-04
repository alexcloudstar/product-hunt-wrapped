import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildLaunch } from '@/test-support/test-fixtures';

import {
  addRevealedYear,
  getProductHuntProfileUrl,
  getProfileView,
  getPublicLinkPath,
  getPublicProfilePath,
  getReplayYearLabel,
  getWrapYearLabel,
  hasVisiblePublicYear,
  mergeRevealedYears,
} from './profile-view';

const CURRENT_YEAR = 2026;
const PAST_YEAR = 2025;

const twoYearLaunches = [
  buildLaunch({ id: 'now', featuredAt: '2026-04-10T12:00:00Z', votesCount: 50 }),
  buildLaunch({ id: 'past', featuredAt: '2025-06-15T12:00:00Z', votesCount: 900 }),
];

describe('mergeRevealedYears', () => {
  it('unions session and saved years without duplicates', () => {
    assert.deepEqual(mergeRevealedYears([CURRENT_YEAR], [PAST_YEAR, CURRENT_YEAR]), [
      CURRENT_YEAR,
      PAST_YEAR,
    ]);
  });

  it('keeps saved years when the session has none', () => {
    assert.deepEqual(mergeRevealedYears([], [CURRENT_YEAR]), [CURRENT_YEAR]);
  });

  it('shows the public link for a current year revealed in an earlier session', () => {
    const teasedOnly = getProfileView({
      launches: [],
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [],
    });
    assert.equal(teasedOnly[0].isTeased, true);
    assert.equal(hasVisiblePublicYear(teasedOnly, mergeRevealedYears([], [CURRENT_YEAR])), true);
  });

  it('hides the public link when neither session nor saved years reveal it', () => {
    const teasedOnly = getProfileView({
      launches: [],
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [],
    });
    assert.equal(hasVisiblePublicYear(teasedOnly, mergeRevealedYears([], [])), false);
  });
});

describe('addRevealedYear', () => {
  it('adds a new year', () => {
    assert.deepEqual(addRevealedYear([], CURRENT_YEAR), [CURRENT_YEAR]);
  });

  it('keeps the same list when the year is already there', () => {
    const years = [CURRENT_YEAR];
    assert.equal(addRevealedYear(years, CURRENT_YEAR), years);
  });
});

describe('getPublicLinkPath', () => {
  const USERNAME = 'alex';
  const PUBLIC_PATH = '/@alex';
  const teasedOnly = getProfileView({
    launches: [],
    currentYear: CURRENT_YEAR,
    thumbnails: {},
    revealedYears: [],
  });
  const withPastYear = getProfileView({
    launches: twoYearLaunches,
    currentYear: CURRENT_YEAR,
    thumbnails: {},
    revealedYears: [],
  });

  it('is null when the only year is an unrevealed current year', () => {
    assert.equal(
      getPublicLinkPath({
        username: USERNAME,
        hasPublicPage: true,
        models: teasedOnly,
        sessionRevealedYears: [],
        savedRevealedYears: [],
      }),
      null,
    );
  });

  it('gives the path when the current year was revealed in an earlier session', () => {
    assert.equal(
      getPublicLinkPath({
        username: USERNAME,
        hasPublicPage: true,
        models: teasedOnly,
        sessionRevealedYears: [],
        savedRevealedYears: [CURRENT_YEAR],
      }),
      PUBLIC_PATH,
    );
  });

  it('gives the path once the current year is revealed in this session', () => {
    assert.equal(
      getPublicLinkPath({
        username: USERNAME,
        hasPublicPage: true,
        models: teasedOnly,
        sessionRevealedYears: [CURRENT_YEAR],
        savedRevealedYears: [],
      }),
      PUBLIC_PATH,
    );
  });

  it('is null when there is no public page, for example after opting out', () => {
    assert.equal(
      getPublicLinkPath({
        username: USERNAME,
        hasPublicPage: false,
        models: withPastYear,
        sessionRevealedYears: [CURRENT_YEAR],
        savedRevealedYears: [CURRENT_YEAR],
      }),
      null,
    );
  });

  it('gives the path when a past year card exists', () => {
    assert.equal(
      getPublicLinkPath({
        username: USERNAME,
        hasPublicPage: true,
        models: withPastYear,
        sessionRevealedYears: [],
        savedRevealedYears: [],
      }),
      PUBLIC_PATH,
    );
  });
});

describe('profile links and labels', () => {
  it('builds the public page path', () => {
    assert.equal(getPublicProfilePath('alex'), '/@alex');
  });

  it('builds the Product Hunt profile url', () => {
    assert.equal(getProductHuntProfileUrl('alex'), 'https://www.producthunt.com/@alex');
  });

  it('labels the wrap and replay buttons with the year', () => {
    assert.equal(getWrapYearLabel(CURRENT_YEAR), 'Wrap your 2026');
    assert.equal(getReplayYearLabel(PAST_YEAR), 'Replay 2025');
  });
});
