import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  LAUNCH_LIST_MUTED_CLASS,
  getLaunchListToggleLabel,
  getLaunchMetaLabel,
  getLaunchRows,
} from './launch-list';
import { getYearStats, type Launch } from './year-stats';

const MIN_TEXT_ALPHA = 50;

describe('LAUNCH_LIST_MUTED_CLASS', () => {
  it('keeps secondary text at white/50 or brighter on black', () => {
    const alphas = [...LAUNCH_LIST_MUTED_CLASS.matchAll(/text-white\/(\d+)/g)].map(
      (match) => Number(match[1])
    );
    assert.ok(alphas.length > 0);
    for (const alpha of alphas) assert.ok(alpha >= MIN_TEXT_ALPHA, `text-white/${alpha}`);
  });
});

describe('getLaunchMetaLabel', () => {
  it('reads upvotes and comments as one line', () => {
    assert.equal(
      getLaunchMetaLabel({ upvotes: 1234, comments: 56 }),
      '1,234 upvotes · 56 comments'
    );
  });

  it('uses the singular for one upvote or one comment', () => {
    assert.equal(getLaunchMetaLabel({ upvotes: 1, comments: 1 }), '1 upvote · 1 comment');
  });

  it('keeps zero counts in the plural', () => {
    assert.equal(getLaunchMetaLabel({ upvotes: 0, comments: 0 }), '0 upvotes · 0 comments');
  });
});

const YEAR = 2025;

function buildLaunch(overrides: Partial<Launch>): Launch {
  return {
    id: 'launch',
    name: 'Launch',
    tagline: 'tagline',
    slug: 'launch',
    url: 'https://www.producthunt.com/products/launch',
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

const launches = [
  buildLaunch({ id: 'a', name: 'Alpha', votesCount: 1200, commentsCount: 30, dailyRank: 3 }),
  buildLaunch({ id: 'b', name: 'Beta', votesCount: 40, commentsCount: 2, dailyRank: null }),
  buildLaunch({ id: 'c', name: 'Gamma', votesCount: 900, commentsCount: 11, dailyRank: 1 }),
  buildLaunch({ id: 'd', name: 'Old', featuredAt: '2024-06-15T12:00:00Z', votesCount: 5 }),
];

describe('getLaunchRows', () => {
  it('maps each launch to a row with its name, link and counts', () => {
    const [row] = getLaunchRows([
      buildLaunch({
        id: 'x',
        name: 'Xray',
        url: 'https://www.producthunt.com/products/xray',
        votesCount: 1234,
        commentsCount: 56,
        dailyRank: 2,
      }),
    ]);

    assert.deepEqual(row, {
      id: 'x',
      name: 'Xray',
      url: 'https://www.producthunt.com/products/xray',
      upvotes: 1234,
      comments: 56,
      bestDayLabel: '#2',
    });
  });

  it('has no best day label when the launch has no daily rank', () => {
    const [row] = getLaunchRows([buildLaunch({ dailyRank: null })]);

    assert.equal(row.bestDayLabel, null);
  });

  it('keeps the order of the launches it is given', () => {
    const rows = getLaunchRows(getYearStats(launches, YEAR).launches);

    assert.deepEqual(
      rows.map((row) => row.id),
      ['c', 'a', 'b']
    );
  });

  it('returns no rows for no launches', () => {
    assert.deepEqual(getLaunchRows([]), []);
  });

  it('adds up to the year card totals', () => {
    const stats = getYearStats(launches, YEAR);
    const rows = getLaunchRows(stats.launches);

    assert.equal(rows.length, stats.launchCount);
    assert.equal(
      rows.reduce((total, row) => total + row.upvotes, 0),
      stats.upvotesReceived
    );
    assert.equal(
      rows.reduce((total, row) => total + row.comments, 0),
      stats.comments
    );
  });
});

describe('getLaunchListToggleLabel', () => {
  it('says "See the 1 launch" in the singular', () => {
    assert.equal(getLaunchListToggleLabel(1, false), 'See the 1 launch');
  });

  it('says "See the N launches" in the plural', () => {
    assert.equal(getLaunchListToggleLabel(3, false), 'See the 3 launches');
  });

  it('groups thousands in the count', () => {
    assert.equal(getLaunchListToggleLabel(1200, false), 'See the 1,200 launches');
  });

  it('says "Hide" instead of "See" while the list is open', () => {
    assert.equal(getLaunchListToggleLabel(1, true), 'Hide the 1 launch');
    assert.equal(getLaunchListToggleLabel(3, true), 'Hide the 3 launches');
  });
});
