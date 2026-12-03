import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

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
  shouldShowYearTabs,
} from './profile-view';
import type { Launch } from './year-stats';

const CURRENT_YEAR = 2026;
const PAST_YEAR = 2025;
const THUMBNAIL_URL = 'https://example.com/logo.png';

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

const twoYearLaunches = [
  buildLaunch({ id: 'now', featuredAt: '2026-04-10T12:00:00Z', votesCount: 50 }),
  buildLaunch({
    id: 'past',
    featuredAt: '2025-06-15T12:00:00Z',
    votesCount: 900,
    commentsCount: 40,
    dailyRank: 1,
    yearlyRank: 1500,
  }),
];

describe('getProfileView', () => {
  it('gives one teased current-year card with no persona when there are no launches', () => {
    const view = getProfileView({
      launches: [],
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [],
    });

    assert.equal(view.length, 1);
    assert.equal(view[0].summary.year, CURRENT_YEAR);
    assert.equal(view[0].summary.launches, 0);
    assert.equal(view[0].isCurrentYear, true);
    assert.equal(view[0].isTeased, true);
    assert.equal(view[0].persona, null);
  });

  it('lists the teased current year first, then past years with their persona', () => {
    const view = getProfileView({
      launches: twoYearLaunches,
      currentYear: CURRENT_YEAR,
      thumbnails: { past: THUMBNAIL_URL },
      revealedYears: [],
    });

    assert.deepEqual(
      view.map((model) => model.summary.year),
      [CURRENT_YEAR, PAST_YEAR]
    );
    assert.equal(view[0].isTeased, true);
    assert.equal(view[0].persona, null);
    assert.equal(view[1].isCurrentYear, false);
    assert.equal(view[1].isTeased, false);
    assert.equal(view[1].persona?.key, 'CHAMPION');
    assert.equal(view[1].summary.upvotes, 900);
    assert.equal(view[1].summary.bestLaunchThumbnailUrl, THUMBNAIL_URL);
  });

  it('reveals the current year once it is in revealedYears', () => {
    const view = getProfileView({
      launches: twoYearLaunches,
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [CURRENT_YEAR],
    });

    assert.equal(view[0].isCurrentYear, true);
    assert.equal(view[0].isTeased, false);
    assert.notEqual(view[0].persona, null);
  });

  it('compares a year to the year before it when that year had launches', () => {
    const view = getProfileView({
      launches: twoYearLaunches,
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [CURRENT_YEAR],
    });

    assert.equal(view[0].comparison?.previousYear, PAST_YEAR);
    assert.equal(view[0].comparison?.upvotes.trend, 'down');
    assert.equal(view[1].comparison, null);
  });

  it('has no comparison on a teased current year', () => {
    const view = getProfileView({
      launches: twoYearLaunches,
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [],
    });

    assert.equal(view[0].isTeased, true);
    assert.equal(view[0].comparison, null);
  });

  it('has no comparison when the year before had no launches', () => {
    const view = getProfileView({
      launches: [buildLaunch({ id: 'old', featuredAt: '2023-06-15T12:00:00Z' }), ...twoYearLaunches],
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [CURRENT_YEAR],
    });

    assert.equal(view[1].summary.year, PAST_YEAR);
    assert.equal(view[1].comparison, null);
    assert.equal(view[2].comparison, null);
  });

  it('uses a null thumbnail when the best launch has none', () => {
    const view = getProfileView({
      launches: twoYearLaunches,
      currentYear: CURRENT_YEAR,
      thumbnails: { past: null },
      revealedYears: [],
    });

    assert.equal(view[0].summary.bestLaunchThumbnailUrl, null);
    assert.equal(view[1].summary.bestLaunchThumbnailUrl, null);
  });
});

describe('getProfileView launch rows', () => {
  const launches = [
    buildLaunch({ id: 'low', featuredAt: '2025-03-01T12:00:00Z', votesCount: 10, dailyRank: 5 }),
    buildLaunch({ id: 'top', featuredAt: '2025-06-15T12:00:00Z', votesCount: 900, dailyRank: 1 }),
    buildLaunch({ id: 'now', featuredAt: '2026-04-10T12:00:00Z', votesCount: 50 }),
  ];

  it('gives each past year its launches in card order', () => {
    const view = getProfileView({
      launches,
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [],
    });
    const pastModel = view[1];

    assert.deepEqual(
      pastModel.launchRows?.map((row) => row.id),
      ['top', 'low']
    );
    assert.equal(
      pastModel.launchRows?.reduce((total, row) => total + row.upvotes, 0),
      pastModel.summary.upvotes
    );
  });

  it('gives no rows to a teased current year', () => {
    const view = getProfileView({
      launches,
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [],
    });

    assert.deepEqual(view[0].launchRows, []);
  });

  it('gives rows to the current year once it is revealed', () => {
    const view = getProfileView({
      launches,
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [CURRENT_YEAR],
    });

    assert.deepEqual(
      view[0].launchRows?.map((row) => row.id),
      ['now']
    );
  });

  it('gives no rows to a year with no launches', () => {
    const view = getProfileView({
      launches: [],
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [CURRENT_YEAR],
    });

    assert.deepEqual(view[0].launchRows, []);
  });
});

describe('hasVisiblePublicYear', () => {
  const teasedOnly = getProfileView({
    launches: [],
    currentYear: CURRENT_YEAR,
    thumbnails: {},
    revealedYears: [],
  });

  it('is false when the only card is a teased current year', () => {
    assert.equal(hasVisiblePublicYear(teasedOnly, []), false);
  });

  it('is true once the current year is revealed', () => {
    assert.equal(hasVisiblePublicYear(teasedOnly, [CURRENT_YEAR]), true);
  });

  it('is true when any past year card exists', () => {
    const view = getProfileView({
      launches: twoYearLaunches,
      currentYear: CURRENT_YEAR,
      thumbnails: {},
      revealedYears: [],
    });
    assert.equal(hasVisiblePublicYear(view, []), true);
  });
});

describe('mergeRevealedYears', () => {
  it('unions session and saved years without duplicates', () => {
    assert.deepEqual(
      mergeRevealedYears([CURRENT_YEAR], [PAST_YEAR, CURRENT_YEAR]),
      [CURRENT_YEAR, PAST_YEAR]
    );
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
    assert.equal(
      hasVisiblePublicYear(teasedOnly, mergeRevealedYears([], [CURRENT_YEAR])),
      true
    );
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
      null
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
      PUBLIC_PATH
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
      PUBLIC_PATH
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
      null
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
      PUBLIC_PATH
    );
  });
});

describe('profile links and labels', () => {
  it('builds the public page path', () => {
    assert.equal(getPublicProfilePath('alex'), '/@alex');
  });

  it('builds the Product Hunt profile url', () => {
    assert.equal(
      getProductHuntProfileUrl('alex'),
      'https://www.producthunt.com/@alex'
    );
  });

  it('labels the wrap and replay buttons with the year', () => {
    assert.equal(getWrapYearLabel(CURRENT_YEAR), 'Wrap your 2026 →');
    assert.equal(getReplayYearLabel(PAST_YEAR), 'Replay 2025');
  });
});

describe('shouldShowYearTabs', () => {
  it('hides the tab row when there is nothing to switch between', () => {
    assert.equal(shouldShowYearTabs(0), false);
    assert.equal(shouldShowYearTabs(1), false);
  });

  it('shows the tab row once there are two or more years', () => {
    assert.equal(shouldShowYearTabs(2), true);
    assert.equal(shouldShowYearTabs(5), true);
  });
});
