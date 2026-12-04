import { test } from 'node:test';
import assert from 'node:assert/strict';

import { EM_DASH } from '@/test-support/test-helpers';

import { getNarrative, getPersonaLabel, selectPersona, type TPersonaKey } from './personas';
import type { TYearSummary } from './year-summary';

const emptySummary: TYearSummary = {
  year: 2026,
  launches: 0,
  upvotes: 0,
  comments: 0,
  numberOneCount: 0,
  bestDailyRank: null,
  bestYearlyRank: null,
  bestLaunchThumbnailUrl: null,
};

const withSummary = (overrides: Partial<TYearSummary>): TYearSummary => ({
  ...emptySummary,
  ...overrides,
});

const keyOf = (overrides: Partial<TYearSummary>): TPersonaKey =>
  selectPersona(withSummary(overrides)).key;

test('LEGEND is a yearly rank under 100', () => {
  assert.equal(keyOf({ launches: 1, bestYearlyRank: 99 }), 'LEGEND');
  assert.notEqual(keyOf({ launches: 1, bestYearlyRank: 100 }), 'LEGEND');
});

test('LEGEND is 2 or more number one finishes, 1 is CHAMPION', () => {
  assert.equal(keyOf({ launches: 2, numberOneCount: 2 }), 'LEGEND');
  assert.equal(keyOf({ launches: 1, numberOneCount: 1 }), 'CHAMPION');
});

test('GLOBAL is a yearly rank under 1000', () => {
  assert.equal(keyOf({ launches: 1, bestYearlyRank: 999 }), 'GLOBAL');
  assert.notEqual(keyOf({ launches: 1, bestYearlyRank: 1000 }), 'GLOBAL');
});

test('CHAMPION wins over BLITZSCALER', () => {
  assert.equal(keyOf({ numberOneCount: 1, upvotes: 600, launches: 1 }), 'CHAMPION');
});

test('GLOBAL wins over CHAMPION', () => {
  assert.equal(keyOf({ numberOneCount: 1, bestYearlyRank: 500 }), 'GLOBAL');
});

test('PODIUM wins over BLITZSCALER', () => {
  assert.equal(keyOf({ bestDailyRank: 2, upvotes: 900 }), 'PODIUM');
});

test('BLITZSCALER wins over SERIAL', () => {
  assert.equal(keyOf({ launches: 3, upvotes: 501 }), 'BLITZSCALER');
});

test('SERIAL wins over CONVERSATION', () => {
  assert.equal(keyOf({ launches: 3, comments: 100 }), 'SERIAL');
});

test('PODIUM is a best daily rank of 2 or 3', () => {
  assert.equal(keyOf({ launches: 1, bestDailyRank: 2 }), 'PODIUM');
  assert.equal(keyOf({ launches: 1, bestDailyRank: 3 }), 'PODIUM');
  assert.notEqual(keyOf({ launches: 1, bestDailyRank: 4 }), 'PODIUM');
});

test('SHARPSHOOTER is exactly 1 launch with a best daily rank of 4 to 10', () => {
  assert.equal(keyOf({ launches: 1, bestDailyRank: 4 }), 'SHARPSHOOTER');
  assert.equal(keyOf({ launches: 1, bestDailyRank: 10 }), 'SHARPSHOOTER');
  assert.equal(keyOf({ launches: 2, bestDailyRank: 4 }), 'TOP_TEN');
  assert.equal(keyOf({ launches: 1, bestDailyRank: 11 }), 'ARCHITECT');
});

test('TOP_TEN is a best daily rank of 4 to 10 with more than 1 launch', () => {
  assert.equal(keyOf({ launches: 2, bestDailyRank: 10 }), 'TOP_TEN');
  assert.notEqual(keyOf({ launches: 2, bestDailyRank: 11 }), 'TOP_TEN');
});

test('BLITZSCALER is more than 500 upvotes', () => {
  assert.equal(keyOf({ launches: 1, upvotes: 501 }), 'BLITZSCALER');
  assert.notEqual(keyOf({ launches: 1, upvotes: 500 }), 'BLITZSCALER');
});

test('SERIAL is 3 or more launches', () => {
  assert.equal(keyOf({ launches: 3 }), 'SERIAL');
  assert.notEqual(keyOf({ launches: 2 }), 'SERIAL');
});

test('CONVERSATION is 100 or more comments', () => {
  assert.equal(keyOf({ launches: 2, comments: 100 }), 'CONVERSATION');
  assert.equal(keyOf({ launches: 2, comments: 99 }), 'STEADY');
});

test('STEADY is 2 launches', () => {
  assert.equal(keyOf({ launches: 2 }), 'STEADY');
});

test('ARCHITECT is 1 launch', () => {
  assert.equal(keyOf({ launches: 1 }), 'ARCHITECT');
});

test('RISING is no launches, and its line uses the summary year', () => {
  const persona = selectPersona(withSummary({ launches: 0, year: 2025 }));
  assert.equal(persona.key, 'RISING');
  assert.equal(persona.desc, '2025 was the warm-up.');
});

test('null ranks never match a rank rule', () => {
  assert.equal(keyOf({ launches: 1, bestDailyRank: null, bestYearlyRank: null }), 'ARCHITECT');
});

const EXPECTED_COPY: {
  overrides: Partial<TYearSummary>;
  key: TPersonaKey;
  name: string;
  desc: string;
}[] = [
  {
    overrides: { launches: 1, bestYearlyRank: 50 },
    key: 'LEGEND',
    name: 'The Industry Legend',
    desc: 'You define Product Hunt.',
  },
  {
    overrides: { launches: 1, bestYearlyRank: 500 },
    key: 'GLOBAL',
    name: 'The Global Contender',
    desc: 'Top 1000 of the whole year. Elite company.',
  },
  {
    overrides: { launches: 1, numberOneCount: 1 },
    key: 'CHAMPION',
    name: 'The Day One Champion',
    desc: 'You took the top spot. The day was yours.',
  },
  {
    overrides: { launches: 1, bestDailyRank: 2 },
    key: 'PODIUM',
    name: 'The Podium Finisher',
    desc: 'So close to gold you could taste it.',
  },
  {
    overrides: { launches: 1, bestDailyRank: 5 },
    key: 'SHARPSHOOTER',
    name: 'The Sharpshooter',
    desc: 'One shot, one hit.',
  },
  {
    overrides: { launches: 2, bestDailyRank: 5 },
    key: 'TOP_TEN',
    name: 'The Top 10 Regular',
    desc: 'The front page knows your name.',
  },
  {
    overrides: { launches: 1, upvotes: 900 },
    key: 'BLITZSCALER',
    name: 'The Blitzscaler',
    desc: 'You ship fast and scale hard.',
  },
  {
    overrides: { launches: 4 },
    key: 'SERIAL',
    name: 'The Serial Maker',
    desc: "You don't launch once. You iterate.",
  },
  {
    overrides: { launches: 2, comments: 150 },
    key: 'CONVERSATION',
    name: 'The Conversation Starter',
    desc: 'Your launches get people talking.',
  },
  {
    overrides: { launches: 2 },
    key: 'STEADY',
    name: 'The Steady Shipper',
    desc: 'Two launches, zero excuses.',
  },
  {
    overrides: { launches: 1 },
    key: 'ARCHITECT',
    name: 'The Growth Architect',
    desc: 'Every launch is a lesson in execution.',
  },
  {
    overrides: { launches: 0, year: 2026 },
    key: 'RISING',
    name: 'The Rising Star',
    desc: '2026 was the warm-up.',
  },
];

test('every persona name and card line matches the spec table', () => {
  for (const { overrides, key, name, desc } of EXPECTED_COPY) {
    const persona = selectPersona(withSummary(overrides));
    assert.equal(persona.key, key);
    assert.equal(persona.name, name);
    assert.equal(persona.desc, desc);
    assert.ok(!persona.desc.includes(EM_DASH));
  }
});

const ALL_PERSONA_KEYS = EXPECTED_COPY.map(({ key }) => key);
const USERNAMES = ['a', 'ab', 'abc', 'abcd', 'abcde', 'abcdef', 'abcdefg', 'abcdefgh'];

const narrativesFor = (key: TPersonaKey): Set<string> =>
  new Set(USERNAMES.map(username => getNarrative(key, username, 2025)));

test('getNarrative never mentions another year and has no em dash', () => {
  for (const key of ALL_PERSONA_KEYS) {
    for (const username of USERNAMES) {
      const line = getNarrative(key, username, 2025);
      assert.ok(!line.includes('2026'));
      assert.ok(!line.includes(EM_DASH));
      assert.ok(line.length > 0);
    }
  }
});

test('getNarrative gives every persona its own lines', () => {
  const lineOwners = new Map<string, TPersonaKey>();
  for (const key of ALL_PERSONA_KEYS) {
    for (const line of narrativesFor(key)) {
      assert.equal(lineOwners.get(line) ?? key, key, `"${line}" is shared`);
      lineOwners.set(line, key);
    }
  }
});

test('getNarrative varies within a persona by username', () => {
  for (const key of ALL_PERSONA_KEYS) {
    assert.ok(narrativesFor(key).size > 1, `${key} has a single line`);
  }
});

test('getNarrative is deterministic for the same persona and username length', () => {
  assert.equal(getNarrative('LEGEND', 'abc', 2025), getNarrative('LEGEND', 'xyz', 2025));
  assert.equal(getNarrative('SERIAL', 'abc', 2025), getNarrative('SERIAL', 'abc', 2025));
});

test('getNarrative fills in the story year where a line uses it', () => {
  const lines = ALL_PERSONA_KEYS.flatMap(key => [...narrativesFor(key)]);
  assert.ok(lines.some(line => line.includes('2025')));
});

test('getPersonaLabel drops the leading article', () => {
  assert.equal(getPersonaLabel({ name: 'The Industry Legend' }), 'Industry Legend');
  assert.equal(getPersonaLabel({ name: 'Steady' }), 'Steady');
});
