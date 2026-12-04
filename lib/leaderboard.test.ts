import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildMaker } from '@/test-support/test-fixtures';

import {
  countPersonas,
  countVisibleByYear,
  filterByPersona,
  formatLaunchedMakers,
  formatPersonaShare,
  getPersonaLabel,
  includeYear,
  LISTED_PERSONAS,
  loadLeaderboardPositions,
  parseLeaderboardSort,
  parseLeaderboardYear,
  parsePersonaFilter,
  rankMakers,
  toLeaderboardEntries,
} from './leaderboard';
import type { TPersonaKey } from './personas';

const CURRENT_YEAR = 2026;

const PERSONA_ORDER = [
  'LEGEND',
  'GLOBAL',
  'CHAMPION',
  'PODIUM',
  'SHARPSHOOTER',
  'TOP_TEN',
  'BLITZSCALER',
  'SERIAL',
  'CONVERSATION',
  'STEADY',
  'ARCHITECT',
  'RISING',
] as const satisfies readonly TPersonaKey[];

type TUnorderedPersona = Exclude<TPersonaKey, (typeof PERSONA_ORDER)[number]>;
const hasEveryPersona: [TUnorderedPersona] extends [never] ? true : false = true;
assert.ok(hasEveryPersona);

const usernamesOf = (entries: { username: string }[]): string[] =>
  entries.map(entry => entry.username);

const ranksOf = (entries: { rank: number }[]): number[] => entries.map(entry => entry.rank);

test('parseLeaderboardYear accepts a 4 digit year inside the wrap range', () => {
  assert.equal(parseLeaderboardYear('2026', CURRENT_YEAR), 2026);
  assert.equal(parseLeaderboardYear('2013', CURRENT_YEAR), 2013);
});

test('parseLeaderboardYear rejects years outside the range and malformed input', () => {
  assert.equal(parseLeaderboardYear('2027', CURRENT_YEAR), null);
  assert.equal(parseLeaderboardYear('2012', CURRENT_YEAR), null);
  assert.equal(parseLeaderboardYear('2026.0', CURRENT_YEAR), null);
  assert.equal(parseLeaderboardYear('02026', CURRENT_YEAR), null);
  assert.equal(parseLeaderboardYear(' 2026', CURRENT_YEAR), null);
  assert.equal(parseLeaderboardYear('abcd', CURRENT_YEAR), null);
});

test('parseLeaderboardSort accepts the known sorts and defaults to votes', () => {
  assert.equal(parseLeaderboardSort('rank'), 'rank');
  assert.equal(parseLeaderboardSort('launches'), 'launches');
  assert.equal(parseLeaderboardSort('votes'), 'votes');
  assert.equal(parseLeaderboardSort('comments'), 'votes');
  assert.equal(parseLeaderboardSort(undefined), 'votes');
  assert.equal(parseLeaderboardSort(['rank', 'launches']), 'votes');
});

test('parsePersonaFilter accepts listed persona keys only', () => {
  assert.equal(parsePersonaFilter('LEGEND'), 'LEGEND');
  assert.equal(parsePersonaFilter('legend'), null);
  assert.equal(parsePersonaFilter('RISING'), null);
  assert.equal(parsePersonaFilter(undefined), null);
  assert.equal(parsePersonaFilter(['LEGEND']), null);
});

test('toLeaderboardEntries computes the persona from the stats', () => {
  const [legend, steady] = toLeaderboardEntries([
    buildMaker({ username: 'a', numberOneCount: 2, bestDailyRank: 1 }),
    buildMaker({ username: 'b', launches: 2 }),
  ]);
  assert.equal(legend.persona.key, 'LEGEND');
  assert.equal(steady.persona.key, 'STEADY');
});

test('rankMakers by votes uses competition ranking with ties sharing a rank', () => {
  const entries = toLeaderboardEntries([
    buildMaker({ username: 'carol', votesReceived: 50 }),
    buildMaker({ username: 'bob', votesReceived: 300 }),
    buildMaker({ username: 'dave', votesReceived: 10 }),
    buildMaker({ username: 'amy', votesReceived: 300 }),
  ]);
  const ranked = rankMakers(entries, 'votes');
  assert.deepEqual(usernamesOf(ranked), ['amy', 'bob', 'carol', 'dave']);
  assert.deepEqual(ranksOf(ranked), [1, 1, 3, 4]);
});

test('rankMakers by best day puts null ranks last and breaks ties on #1s then votes', () => {
  const entries = toLeaderboardEntries([
    buildMaker({ username: 'none', bestDailyRank: null, votesReceived: 9000 }),
    buildMaker({ username: 'five', bestDailyRank: 5 }),
    buildMaker({ username: 'one-low', bestDailyRank: 1, numberOneCount: 1, votesReceived: 50 }),
    buildMaker({ username: 'one-high', bestDailyRank: 1, numberOneCount: 1, votesReceived: 90 }),
    buildMaker({ username: 'one-many', bestDailyRank: 1, numberOneCount: 3, votesReceived: 10 }),
  ]);
  const ranked = rankMakers(entries, 'rank');
  assert.deepEqual(usernamesOf(ranked), ['one-many', 'one-high', 'one-low', 'five', 'none']);
  assert.deepEqual(ranksOf(ranked), [1, 2, 3, 4, 5]);
});

test('rankMakers by best day ties makers with identical keys', () => {
  const entries = toLeaderboardEntries([
    buildMaker({ username: 'zed', bestDailyRank: null }),
    buildMaker({ username: 'kim', bestDailyRank: null }),
    buildMaker({ username: 'top', bestDailyRank: 2 }),
  ]);
  const ranked = rankMakers(entries, 'rank');
  assert.deepEqual(usernamesOf(ranked), ['top', 'kim', 'zed']);
  assert.deepEqual(ranksOf(ranked), [1, 2, 2]);
});

test('rankMakers by launches breaks ties on votes', () => {
  const entries = toLeaderboardEntries([
    buildMaker({ username: 'few', launches: 1, votesReceived: 999 }),
    buildMaker({ username: 'many-low', launches: 4, votesReceived: 10 }),
    buildMaker({ username: 'many-high', launches: 4, votesReceived: 20 }),
  ]);
  const ranked = rankMakers(entries, 'launches');
  assert.deepEqual(usernamesOf(ranked), ['many-high', 'many-low', 'few']);
  assert.deepEqual(ranksOf(ranked), [1, 2, 3]);
});

test('rankMakers does not mutate its input', () => {
  const entries = toLeaderboardEntries([
    buildMaker({ username: 'b', votesReceived: 1 }),
    buildMaker({ username: 'a', votesReceived: 2 }),
  ]);
  rankMakers(entries, 'votes');
  assert.deepEqual(usernamesOf(entries), ['b', 'a']);
});

test('filterByPersona keeps the overall rank of the remaining makers', () => {
  const ranked = rankMakers(
    toLeaderboardEntries([
      buildMaker({ username: 'legend', numberOneCount: 2, votesReceived: 900 }),
      buildMaker({ username: 'steady', launches: 2, votesReceived: 500 }),
      buildMaker({ username: 'legend-two', numberOneCount: 3, votesReceived: 100 }),
    ]),
    'votes',
  );
  const legends = filterByPersona(ranked, 'LEGEND');
  assert.deepEqual(usernamesOf(legends), ['legend', 'legend-two']);
  assert.deepEqual(ranksOf(legends), [1, 3]);
});

test('filterByPersona with no persona keeps everyone', () => {
  const ranked = rankMakers(toLeaderboardEntries([buildMaker()]), 'votes');
  assert.equal(filterByPersona(ranked, null).length, 1);
});

test('countPersonas lists present personas in persona order with their names', () => {
  const counts = countPersonas(
    toLeaderboardEntries([
      buildMaker({ username: 'a', launches: 2 }),
      buildMaker({ username: 'b', numberOneCount: 2 }),
      buildMaker({ username: 'c', launches: 2 }),
    ]),
  );
  assert.deepEqual(counts, [
    { key: 'LEGEND', name: 'The Industry Legend', count: 1 },
    { key: 'STEADY', name: 'The Steady Shipper', count: 2 },
  ]);
});

test('countPersonas of an empty year is empty', () => {
  assert.deepEqual(countPersonas([]), []);
});

test('formatPersonaShare shows raw counts below the rarity sample', () => {
  assert.equal(formatPersonaShare(4, 49), '4');
  assert.equal(formatPersonaShare(1200, 1300), '92%');
});

test('formatPersonaShare shows a rounded percent at or above the rarity sample', () => {
  assert.equal(formatPersonaShare(2, 50), '4%');
  assert.equal(formatPersonaShare(4, 100), '4%');
  assert.equal(formatPersonaShare(52, 1300), '4%');
  assert.equal(formatPersonaShare(1, 1300), '<1%');
  assert.equal(formatPersonaShare(0, 1300), '0%');
});

test('getPersonaLabel drops the leading article', () => {
  const [legend] = toLeaderboardEntries([buildMaker({ numberOneCount: 2 })]);
  assert.equal(getPersonaLabel(legend.persona), 'Industry Legend');
  assert.equal(getPersonaLabel({ name: 'Steady' }), 'Steady');
});

test('countVisibleByYear applies the public gates and keeps the current year', () => {
  const years = countVisibleByYear(
    [
      { year: 2025, isOptedOut: false, hasPublicConsent: true, isRevealed: false, count: 7 },
      { year: 2025, isOptedOut: false, hasPublicConsent: true, isRevealed: true, count: 3 },
      { year: 2025, isOptedOut: false, hasPublicConsent: false, isRevealed: true, count: 40 },
      { year: 2024, isOptedOut: true, hasPublicConsent: true, isRevealed: true, count: 9 },
      { year: 2026, isOptedOut: false, hasPublicConsent: true, isRevealed: false, count: 5 },
    ],
    CURRENT_YEAR,
  );
  assert.deepEqual(years, [
    { year: 2026, count: 0 },
    { year: 2025, count: 10 },
  ]);
});

test('countVisibleByYear counts revealed current year rows', () => {
  const years = countVisibleByYear(
    [{ year: 2026, isOptedOut: false, hasPublicConsent: true, isRevealed: true, count: 2 }],
    CURRENT_YEAR,
  );
  assert.deepEqual(years, [{ year: 2026, count: 2 }]);
});

test('LISTED_PERSONAS is every persona except Rising Star, in persona order', () => {
  assert.deepEqual(
    LISTED_PERSONAS,
    PERSONA_ORDER.filter(key => key !== 'RISING'),
  );
});

test('loadLeaderboardPositions reads the position of each written year', async () => {
  const positionsByYear: Record<number, { rank: number; total: number }> = {
    2026: { rank: 2, total: 2 },
    2025: { rank: 1, total: 1 },
  };
  const readRows: unknown[] = [];
  const errors: unknown[] = [];
  const rows = [
    { username: 'me', year: 2026, votesReceived: 10 },
    { username: 'me', year: 2025, votesReceived: 10 },
  ];
  const positions = await loadLeaderboardPositions(
    rows,
    async row => {
      readRows.push(row);
      return positionsByYear[row.year];
    },
    error => errors.push(error),
  );
  assert.deepEqual(positions, positionsByYear);
  assert.deepEqual(readRows, rows);
  assert.deepEqual(errors, []);
});

test('loadLeaderboardPositions falls back to no positions and reports a read failure', async () => {
  const failure = new Error('db down');
  const errors: unknown[] = [];
  const positions = await loadLeaderboardPositions(
    [{ username: 'me', year: 2026, votesReceived: 10 }],
    async () => {
      throw failure;
    },
    error => errors.push(error),
  );
  assert.deepEqual(positions, {});
  assert.deepEqual(errors, [failure]);
});

test('loadLeaderboardPositions has nothing to read without rows', async () => {
  let readCount = 0;
  const positions = await loadLeaderboardPositions(
    [],
    async () => {
      readCount += 1;
      return { rank: 1, total: 1 };
    },
    () => undefined,
  );
  assert.deepEqual(positions, {});
  assert.equal(readCount, 0);
});

test('includeYear adds a missing year in newest first order', () => {
  const years = [
    { year: 2026, count: 4 },
    { year: 2024, count: 2 },
  ];
  assert.deepEqual(includeYear(years, 2025), [
    { year: 2026, count: 4 },
    { year: 2025, count: 0 },
    { year: 2024, count: 2 },
  ]);
  assert.equal(includeYear(years, 2026), years);
});

test('formatLaunchedMakers describes the year population', () => {
  assert.equal(formatLaunchedMakers(1300, 2026), '1,300 makers who launched in 2026');
  assert.equal(formatLaunchedMakers(1, 2025), '1 maker who launched in 2025');
});
