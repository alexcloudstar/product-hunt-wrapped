import { test } from 'node:test';
import assert from 'node:assert/strict';

import type { LeaderboardMaker } from './leaderboard';
import {
  getPersonaRarityLine,
  getRarityYears,
  loadPersonaRarity,
  tallyPersonas,
  type PersonaTally,
} from './persona-rarity';
import type { Launch } from './year-stats';

const CURRENT_YEAR = 2026;
const LEGEND = { key: 'LEGEND', name: 'The Industry Legend' } as const;
const BLITZSCALER = { key: 'BLITZSCALER', name: 'The Blitzscaler' } as const;
const RISING = { key: 'RISING', name: 'The Rising Star' } as const;

const makeMaker = (overrides: Partial<LeaderboardMaker> = {}): LeaderboardMaker => ({
  username: 'alex',
  name: 'Alex',
  avatarUrl: null,
  year: CURRENT_YEAR,
  launches: 1,
  votesReceived: 100,
  comments: 10,
  numberOneCount: 0,
  bestDailyRank: null,
  bestYearlyRank: null,
  ...overrides,
});

const makeLaunch = (featuredAt: string): Launch => ({
  id: featuredAt,
  name: 'Launch',
  tagline: 'A product',
  slug: 'launch',
  url: 'https://example.com/launch',
  featuredAt,
  scheduledAt: null,
  createdAt: featuredAt,
  votesCount: 10,
  commentsCount: 2,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
});

const tally = (total: number, counts: PersonaTally['counts']): PersonaTally => ({ total, counts });

test('tallyPersonas counts each persona in the saved pool', () => {
  const pool = [
    makeMaker({ username: 'a', numberOneCount: 2 }),
    makeMaker({ username: 'b' }),
    makeMaker({ username: 'c' }),
  ];
  assert.deepEqual(tallyPersonas(pool), { total: 3, counts: { LEGEND: 1, ARCHITECT: 2 } });
});

test('getPersonaRarityLine stays hidden until the year has enough saved wraps', () => {
  assert.equal(getPersonaRarityLine(LEGEND, undefined), null);
  assert.equal(getPersonaRarityLine(LEGEND, tally(49, { LEGEND: 2 })), null);
  assert.notEqual(getPersonaRarityLine(LEGEND, tally(50, { LEGEND: 2 })), null);
});

test('getPersonaRarityLine calls a small share rare', () => {
  assert.equal(
    getPersonaRarityLine(LEGEND, tally(50, { LEGEND: 2 })),
    'Only 4% of makers are Industry Legends',
  );
  assert.equal(
    getPersonaRarityLine(LEGEND, tally(100, { LEGEND: 20 })),
    'Only 20% of makers are Industry Legends',
  );
});

test('getPersonaRarityLine drops "Only" for a large share', () => {
  assert.equal(
    getPersonaRarityLine(BLITZSCALER, tally(50, { BLITZSCALER: 20 })),
    '40% of makers are Blitzscalers',
  );
});

test('getPersonaRarityLine says "Under 1%" for tiny shares', () => {
  assert.equal(
    getPersonaRarityLine(LEGEND, tally(300, { LEGEND: 1 })),
    'Under 1% of makers are Industry Legends',
  );
});

test('getPersonaRarityLine is hidden when nobody saved shares the persona', () => {
  assert.equal(getPersonaRarityLine(LEGEND, tally(80, { ARCHITECT: 80 })), null);
  assert.equal(getPersonaRarityLine(RISING, tally(80, { ARCHITECT: 80 })), null);
});

test('getRarityYears lists the revealable years the maker launched in', () => {
  const launches = [
    makeLaunch('2026-03-04T16:00:00Z'),
    makeLaunch('2026-05-04T16:00:00Z'),
    makeLaunch('2024-03-04T16:00:00Z'),
    makeLaunch('2027-03-04T16:00:00Z'),
  ];
  assert.deepEqual(getRarityYears(launches, CURRENT_YEAR), [2026, 2024]);
});

test('loadPersonaRarity tallies each year from its pool', async () => {
  const pools: Record<number, LeaderboardMaker[]> = {
    2026: [makeMaker({ numberOneCount: 2 })],
    2025: [],
  };
  const errors: unknown[] = [];
  const rarity = await loadPersonaRarity(
    [2026, 2025],
    async (year) => pools[year],
    (error) => errors.push(error),
  );
  assert.deepEqual(rarity, {
    2026: { total: 1, counts: { LEGEND: 1 } },
    2025: { total: 0, counts: {} },
  });
  assert.deepEqual(errors, []);
});

test('loadPersonaRarity reports a read failure and falls back to no rarity', async () => {
  const failure = new Error('db down');
  const errors: unknown[] = [];
  const rarity = await loadPersonaRarity(
    [2026],
    async () => {
      throw failure;
    },
    (error) => errors.push(error),
  );
  assert.deepEqual(rarity, {});
  assert.deepEqual(errors, [failure]);
});
