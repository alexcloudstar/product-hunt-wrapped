import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  getCanonicalComparePath,
  getCompareDescription,
  getCompareHeading,
  getComparePath,
  getCompareRows,
  getCompareTitle,
  getCompareYearPath,
  getFriendCompareTarget,
  getNotReadyMetadata,
  getPendingLine,
  getSharedYears,
  getStatWinner,
  getWrappedYearsLine,
  getYearPair,
  resolveCompareParams,
  resolveCompareState,
  selectCompareYear,
} from './compare';
import type { TPersona } from './personas';
import type { TPublicMaker, TPublicProfileResult } from './public-profile';
import { SITE_SHARE_DESCRIPTION } from './site-metadata';
import type { TYearSummary } from './year-summary';

const makeSummary = (overrides: Partial<TYearSummary> = {}): TYearSummary => ({
  year: 2026,
  launches: 2,
  upvotes: 300,
  comments: 40,
  numberOneCount: 0,
  bestDailyRank: 5,
  bestYearlyRank: null,
  bestLaunchThumbnailUrl: null,
  ...overrides,
});

const makeMaker = (username: string, years: number[]): TPublicMaker => ({
  username,
  name: null,
  headline: null,
  avatarUrl: null,
  years: years.map(year => makeSummary({ year })),
});

const found = (maker: TPublicMaker): TPublicProfileResult => ({ status: 'found', maker });
const NOT_FOUND: TPublicProfileResult = { status: 'not_found' };
const USERNAMES = { left: 'alice', right: 'bob' };

describe('resolveCompareParams', () => {
  it('normalizes both usernames, accepting @ and %40 prefixes', () => {
    assert.deepEqual(resolveCompareParams('@Alice', '%40Bob'), {
      status: 'pair',
      usernames: { left: 'alice', right: 'bob' },
    });
  });

  it('treats the same maker twice as a single page', () => {
    assert.deepEqual(resolveCompareParams('alice', '@ALICE'), {
      status: 'same',
      username: 'alice',
    });
  });

  it('rejects an invalid username on either side', () => {
    assert.deepEqual(resolveCompareParams('alice', 'bob!'), { status: 'invalid' });
    assert.deepEqual(resolveCompareParams('%zz', 'bob'), { status: 'invalid' });
    assert.deepEqual(resolveCompareParams('', 'bob'), { status: 'invalid' });
  });
});

describe('getStatWinner', () => {
  it('picks the higher value when higher wins', () => {
    assert.equal(getStatWinner(5, 3, 'higher'), 'left');
    assert.equal(getStatWinner(3, 5, 'higher'), 'right');
  });

  it('picks the lower value when lower wins', () => {
    assert.equal(getStatWinner(1, 4, 'lower'), 'left');
    assert.equal(getStatWinner(4, 1, 'lower'), 'right');
  });

  it('returns no winner on a tie', () => {
    assert.equal(getStatWinner(2, 2, 'higher'), null);
    assert.equal(getStatWinner(null, null, 'lower'), null);
  });

  it('lets any value beat a missing one', () => {
    assert.equal(getStatWinner(null, 40, 'lower'), 'right');
    assert.equal(getStatWinner(40, null, 'lower'), 'left');
  });
});

describe('getCompareRows', () => {
  it('formats the four stats and marks each winner', () => {
    const left = makeSummary({ launches: 3, upvotes: 1200, bestDailyRank: 2, numberOneCount: 1 });
    const right = makeSummary({
      launches: 3,
      upvotes: 900,
      bestDailyRank: null,
      numberOneCount: 2,
    });

    assert.deepEqual(getCompareRows(left, right), [
      { label: 'Launches', values: { left: '3', right: '3' }, winner: null },
      { label: 'Upvotes', values: { left: '1,200', right: '900' }, winner: 'left' },
      { label: 'Best day', values: { left: '#2', right: '-' }, winner: 'left' },
      { label: '#1 finishes', values: { left: '1', right: '2' }, winner: 'right' },
    ]);
  });
});

describe('getSharedYears', () => {
  it('returns the years both makers have, newest first', () => {
    const left = [2024, 2026, 2025].map(year => makeSummary({ year }));
    const right = [2023, 2024, 2026].map(year => makeSummary({ year }));
    assert.deepEqual(getSharedYears(left, right), [2026, 2024]);
  });

  it('returns nothing when no year overlaps', () => {
    assert.deepEqual(getSharedYears([makeSummary({ year: 2025 })], [makeSummary()]), []);
  });
});

describe('selectCompareYear', () => {
  const sharedYears = [2026, 2025];

  it('defaults to the newest shared year', () => {
    assert.equal(selectCompareYear(sharedYears, undefined), 2026);
  });

  it('uses a requested shared year', () => {
    assert.equal(selectCompareYear(sharedYears, '2025'), 2025);
  });

  it('ignores a year they do not share or a malformed value', () => {
    assert.equal(selectCompareYear(sharedYears, '2024'), 2026);
    assert.equal(selectCompareYear(sharedYears, '2025abc'), 2026);
    assert.equal(selectCompareYear(sharedYears, ['2025', '2026']), 2026);
  });
});

describe('resolveCompareState', () => {
  it('lists every maker who is not public yet', () => {
    assert.deepEqual(resolveCompareState(USERNAMES, { left: NOT_FOUND, right: NOT_FOUND }), {
      status: 'pending',
      usernames: USERNAMES,
      pendingUsernames: ['alice', 'bob'],
    });
  });

  it('names only the missing side when one maker is public', () => {
    const alice = makeMaker('Alice', [2026]);
    assert.deepEqual(resolveCompareState(USERNAMES, { left: found(alice), right: NOT_FOUND }), {
      status: 'pending',
      usernames: { left: 'Alice', right: 'bob' },
      pendingUsernames: ['bob'],
    });
  });

  it('reports when both are public but share no year', () => {
    const alice = makeMaker('alice', [2025]);
    const bob = makeMaker('bob', [2026]);
    assert.deepEqual(resolveCompareState(USERNAMES, { left: found(alice), right: found(bob) }), {
      status: 'no_shared_year',
      usernames: USERNAMES,
      makers: { left: alice, right: bob },
    });
  });

  it('is ready with the shared years when both are public', () => {
    const alice = makeMaker('Alice', [2026, 2025, 2024]);
    const bob = makeMaker('bob', [2026, 2024]);
    assert.deepEqual(resolveCompareState(USERNAMES, { left: found(alice), right: found(bob) }), {
      status: 'ready',
      usernames: { left: 'Alice', right: 'bob' },
      makers: { left: alice, right: bob },
      sharedYears: [2026, 2024],
    });
  });
});

describe('getYearPair', () => {
  it('returns both summaries for the year', () => {
    const makers = { left: makeMaker('alice', [2026]), right: makeMaker('bob', [2026]) };
    const pair = getYearPair(makers, 2026);
    assert.equal(pair?.left.year, 2026);
    assert.equal(pair?.right.year, 2026);
  });

  it('returns null when one side lacks the year', () => {
    const makers = { left: makeMaker('alice', [2026]), right: makeMaker('bob', [2025]) };
    assert.equal(getYearPair(makers, 2026), null);
  });
});

describe('getFriendCompareTarget', () => {
  it('builds the compare path from a typed handle', () => {
    assert.deepEqual(getFriendCompareTarget('Alice', '  @Bob '), {
      status: 'ready',
      path: '/compare/alice/bob',
    });
  });

  it('rejects an invalid handle', () => {
    assert.deepEqual(getFriendCompareTarget('alice', 'not a handle'), { status: 'invalid' });
    assert.deepEqual(getFriendCompareTarget('alice', '   '), { status: 'invalid' });
  });

  it('rejects comparing with yourself', () => {
    assert.deepEqual(getFriendCompareTarget('Alice', '@alice'), { status: 'self' });
  });
});

describe('compare copy', () => {
  const personas: Record<'left' | 'right', TPersona> = {
    left: { key: 'SERIAL', name: 'The Serial Shipper', desc: 'Ships a lot.' },
    right: { key: 'CHAMPION', name: 'The Champion', desc: 'Won a day.' },
  };

  it('builds the paths', () => {
    assert.equal(getComparePath('alice', 'bob'), '/compare/alice/bob');
    assert.equal(getCompareYearPath('alice', 'bob', 2025), '/compare/alice/bob?year=2025');
  });

  it('builds one canonical path for both orders of the same pair', () => {
    assert.equal(getCanonicalComparePath({ left: 'bob', right: 'alice' }), '/compare/alice/bob');
    assert.equal(getCanonicalComparePath(USERNAMES), '/compare/alice/bob');
  });

  it('orders the canonical pair without regard to case', () => {
    assert.equal(getCanonicalComparePath({ left: 'bob', right: 'Alice' }), '/compare/Alice/bob');
  });

  it('builds the title, heading and description', () => {
    assert.equal(getCompareTitle(USERNAMES), '@alice vs @bob');
    assert.equal(getCompareHeading(USERNAMES, 2026), '@alice vs @bob · 2026');
    assert.equal(
      getCompareDescription(personas, 2026),
      'The Serial Shipper vs The Champion on Product Hunt Wrapped 2026',
    );
  });

  it('keeps a not-ready pair out of search results but follows its links', () => {
    const metadata = getNotReadyMetadata(USERNAMES);
    assert.equal(metadata.title, '@alice vs @bob');
    assert.deepEqual(metadata.robots, { index: false, follow: true });
  });

  it('shares a not-ready pair under its own title and url instead of the home page', () => {
    const { openGraph, twitter } = getNotReadyMetadata(USERNAMES);
    assert.deepEqual(openGraph, {
      siteName: 'PH Wrapped',
      locale: 'en_US',
      type: 'website',
      title: '@alice vs @bob | PH Wrapped',
      description: SITE_SHARE_DESCRIPTION,
      url: '/compare/alice/bob',
    });
    assert.deepEqual(twitter, {
      card: 'summary_large_image',
      creator: '@alexcloudstar',
      title: '@alice vs @bob | PH Wrapped',
      description: SITE_SHARE_DESCRIPTION,
    });
  });

  it('gives a not-ready pair no canonical so it stays a plain noindex page', () => {
    assert.equal('alternates' in getNotReadyMetadata(USERNAMES), false);
  });

  it('explains who still has to wrap or go public', () => {
    assert.equal(
      getPendingLine('bob'),
      "@bob hasn't wrapped yet or hasn't made their page public.",
    );
  });

  it('lists the years a maker wrapped', () => {
    assert.equal(getWrappedYearsLine('alice', [2025, 2024]), '@alice wrapped 2025, 2024.');
  });
});
