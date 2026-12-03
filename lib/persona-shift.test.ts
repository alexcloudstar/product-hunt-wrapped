import { test } from 'node:test';
import assert from 'node:assert/strict';

import { formatPersonaShift, getPersonaShift } from './persona-shift';
import { compareToPreviousYear } from './year-compare';
import { getYearStats, type Launch } from './year-stats';

const CURRENT_YEAR = 2025;
const PREVIOUS_YEAR = 2024;
const EM_DASH = String.fromCharCode(0x2014);

const makeLaunch = (year: number, overrides: Partial<Launch> = {}): Launch => ({
  id: `${year}-${overrides.votesCount ?? 0}-${overrides.dailyRank ?? 0}`,
  name: 'Launch',
  tagline: 'A product',
  slug: 'launch',
  url: 'https://example.com/launch',
  featuredAt: `${year}-06-15T16:00:00Z`,
  scheduledAt: null,
  createdAt: `${year}-06-15T16:00:00Z`,
  votesCount: 10,
  commentsCount: 2,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
  ...overrides,
});

const statsOf = (launches: Launch[], year: number) => getYearStats(launches, year);

test('getPersonaShift shows the move from last year to this year', () => {
  const previous = statsOf([makeLaunch(PREVIOUS_YEAR)], PREVIOUS_YEAR);
  const current = statsOf([makeLaunch(CURRENT_YEAR, { votesCount: 900 })], CURRENT_YEAR);
  const shift = getPersonaShift(previous, current);
  assert.deepEqual(shift, { lead: 'Growth Architect →', name: 'Blitzscaler' });
  assert.equal(shift && formatPersonaShift(shift), 'Growth Architect → Blitzscaler');
});

test('getPersonaShift says "Still" when the persona held', () => {
  const previous = statsOf([makeLaunch(PREVIOUS_YEAR, { votesCount: 700 })], PREVIOUS_YEAR);
  const current = statsOf([makeLaunch(CURRENT_YEAR, { votesCount: 900 })], CURRENT_YEAR);
  assert.deepEqual(getPersonaShift(previous, current), { lead: 'Still a', name: 'Blitzscaler' });
});

test('getPersonaShift uses "an" before a vowel', () => {
  const legendLaunch = (year: number) => makeLaunch(year, { yearlyRank: 50 });
  const previous = statsOf([legendLaunch(PREVIOUS_YEAR)], PREVIOUS_YEAR);
  const current = statsOf([legendLaunch(CURRENT_YEAR)], CURRENT_YEAR);
  assert.deepEqual(getPersonaShift(previous, current), {
    lead: 'Still an',
    name: 'Industry Legend',
  });
});

test('getPersonaShift is hidden unless both years earned a persona', () => {
  const previous = statsOf([makeLaunch(PREVIOUS_YEAR)], PREVIOUS_YEAR);
  const empty = statsOf([], CURRENT_YEAR);
  assert.equal(getPersonaShift(previous, empty), null);
  assert.equal(getPersonaShift(statsOf([], PREVIOUS_YEAR), previous), null);
});

test('compareToPreviousYear carries the persona shift without an em dash', () => {
  const launches = [
    makeLaunch(PREVIOUS_YEAR),
    makeLaunch(CURRENT_YEAR, { dailyRank: 1 }),
  ];
  const comparison = compareToPreviousYear(launches, statsOf(launches, CURRENT_YEAR));
  assert.deepEqual(comparison?.personaShift, {
    lead: 'Growth Architect →',
    name: 'Day One Champion',
  });
  assert.ok(!formatPersonaShift({ lead: 'Still a', name: 'Blitzscaler' }).includes(EM_DASH));
});
