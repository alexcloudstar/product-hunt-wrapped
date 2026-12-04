import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildMaker } from '@/test-support/test-fixtures';

import {
  LEADERBOARD_SORTS,
  LEADERBOARD_VIEW_LIMIT,
  rankMakers,
  toLeaderboardEntries,
  type TLeaderboardMaker,
} from './leaderboard';
import type { TLeaderboardSort } from './leaderboard-links';
import {
  isRevealRequired,
  LEADERBOARD_SORT_ORDER,
  summarizePersonas,
  toFilteredLeaderboardView,
  toLeaderboardPosition,
  toTopLeaderboardView,
} from './leaderboard-query';
import { isPublicSnapshotVisible } from './public-profile';

const CURRENT_YEAR = 2026;
const POOL_SIZE = 130;
const SORTS_BEFORE = -1;
const SORTS_AFTER = 1;

const makePool = (size: number): TLeaderboardMaker[] =>
  Array.from({ length: size }, (_, index) =>
    buildMaker({
      username: `maker_${(index * 37) % size}`,
      launches: (index % 4) + 1,
      votesReceived: (index % 9) * 120,
      comments: (index % 5) * 40,
      numberOneCount: index % 11 === 0 ? 1 : 0,
      bestDailyRank: index % 3 === 0 ? null : (index % 12) + 1,
      bestYearlyRank: index % 17 === 0 ? 500 : null,
    }),
  );

const compareBySortOrder =
  (sort: TLeaderboardSort) =>
  (a: TLeaderboardMaker, b: TLeaderboardMaker): number => {
    for (const { field, direction } of LEADERBOARD_SORT_ORDER[sort]) {
      const left = a[field];
      const right = b[field];
      if (left === right) continue;
      if (left === null) return SORTS_AFTER;
      if (right === null) return SORTS_BEFORE;
      return direction === 'asc' ? left - right : right - left;
    }
    if (a.username === b.username) return 0;
    return a.username < b.username ? SORTS_BEFORE : SORTS_AFTER;
  };

const sortBySortOrder = (makers: TLeaderboardMaker[], sort: TLeaderboardSort) =>
  [...makers].sort(compareBySortOrder(sort));

const usernamesOf = (entries: { username: string }[]): string[] =>
  entries.map(entry => entry.username);

test('LEADERBOARD_SORT_ORDER matches the order rankMakers gives every sort', () => {
  const pool = makePool(POOL_SIZE);
  for (const sort of LEADERBOARD_SORTS) {
    assert.deepEqual(
      usernamesOf(sortBySortOrder(pool, sort)),
      usernamesOf(rankMakers(toLeaderboardEntries(pool), sort)),
      sort,
    );
  }
});

test('toTopLeaderboardView of the sorted top slice equals the full unfiltered view', () => {
  const pool = makePool(POOL_SIZE);
  const summary = summarizePersonas(pool);
  for (const sort of LEADERBOARD_SORTS) {
    const top = sortBySortOrder(pool, sort).slice(0, LEADERBOARD_VIEW_LIMIT);
    assert.deepEqual(
      toTopLeaderboardView(top, sort, summary),
      toFilteredLeaderboardView(pool, sort, null),
      sort,
    );
  }
});

test('toFilteredLeaderboardView keeps overall ranks and counts every match', () => {
  const pool = [
    buildMaker({ username: 'a', votesReceived: 300, launches: 2 }),
    buildMaker({ username: 'b', votesReceived: 200, numberOneCount: 2 }),
    buildMaker({ username: 'c', votesReceived: 100, launches: 2 }),
  ];
  const view = toFilteredLeaderboardView(pool, 'votes', 'STEADY');
  assert.equal(view.total, 3);
  assert.equal(view.matchCount, 2);
  assert.deepEqual(
    view.rows.map(({ username, rank }) => ({ username, rank })),
    [
      { username: 'a', rank: 1 },
      { username: 'c', rank: 3 },
    ],
  );
  assert.deepEqual(view.personaCounts, [
    { key: 'LEGEND', name: 'The Industry Legend', count: 1 },
    { key: 'STEADY', name: 'The Steady Shipper', count: 2 },
  ]);
});

test('toFilteredLeaderboardView caps the rows at the view limit', () => {
  const view = toFilteredLeaderboardView(makePool(POOL_SIZE), 'votes', null);
  assert.equal(view.rows.length, LEADERBOARD_VIEW_LIMIT);
  assert.equal(view.matchCount, POOL_SIZE);
});

test('summarizePersonas counts the pool and lists present personas', () => {
  assert.deepEqual(
    summarizePersonas([
      buildMaker({ username: 'a', numberOneCount: 2 }),
      buildMaker({ username: 'b' }),
    ]),
    {
      total: 2,
      personaCounts: [
        { key: 'LEGEND', name: 'The Industry Legend', count: 1 },
        { key: 'ARCHITECT', name: 'The Growth Architect', count: 1 },
      ],
    },
  );
});

test('summarizePersonas of an empty year is empty', () => {
  assert.deepEqual(summarizePersonas([]), { total: 0, personaCounts: [] });
});

test('isRevealRequired agrees with the public visibility rule', () => {
  for (const year of [CURRENT_YEAR - 2, CURRENT_YEAR - 1, CURRENT_YEAR]) {
    for (const isRevealed of [true, false]) {
      const isVisible = isPublicSnapshotVisible(
        { year, isRevealed, isMakerOptedOut: false, hasPublicConsent: true },
        CURRENT_YEAR,
      );
      assert.equal(isVisible, !isRevealRequired(year, CURRENT_YEAR) || isRevealed);
    }
  }
});

test('toLeaderboardPosition ranks behind the makers ahead and counts the viewer', () => {
  assert.deepEqual(toLeaderboardPosition({ ahead: 1, others: 4 }), { rank: 2, total: 5 });
});

test('toLeaderboardPosition counts the viewer when nobody else is visible', () => {
  assert.deepEqual(toLeaderboardPosition({ ahead: 0, others: 0 }), { rank: 1, total: 1 });
});
