import { test } from 'node:test';
import assert from 'node:assert/strict';

import { getLaunchRhythm, getLaunchRhythmCopy } from './launch-rhythm';
import type { Launch } from './year-stats';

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

const launchesOn = (...dates: string[]): Launch[] => dates.map(makeLaunch);

test('getLaunchRhythm needs at least two launches', () => {
  assert.equal(getLaunchRhythm([]), null);
  assert.equal(getLaunchRhythm(launchesOn('2025-03-04T16:00:00Z')), null);
});

test('getLaunchRhythm reports the longest run of consecutive launch weeks', () => {
  const launches = launchesOn(
    '2025-03-04T16:00:00Z',
    '2025-03-11T16:00:00Z',
    '2025-03-18T16:00:00Z',
    '2025-06-03T16:00:00Z',
    '2025-06-10T16:00:00Z',
  );
  assert.deepEqual(getLaunchRhythm(launches), { kind: 'streak', weeks: 3 });
});

test('getLaunchRhythm counts two launches in the same week as one week', () => {
  const launches = launchesOn(
    '2025-03-03T16:00:00Z',
    '2025-03-07T16:00:00Z',
    '2025-03-12T16:00:00Z',
  );
  assert.deepEqual(getLaunchRhythm(launches), { kind: 'streak', weeks: 2 });
});

test('getLaunchRhythm starts weeks on Monday', () => {
  const sundayThenMonday = launchesOn('2025-03-09T16:00:00Z', '2025-03-10T16:00:00Z');
  const mondayThenSunday = launchesOn('2025-03-10T16:00:00Z', '2025-03-16T16:00:00Z');
  assert.deepEqual(getLaunchRhythm(sundayThenMonday), { kind: 'streak', weeks: 2 });
  assert.equal(getLaunchRhythm(mondayThenSunday), null);
});

test('getLaunchRhythm reads weeks in Product Hunt time', () => {
  const sundayNightThenMonday = launchesOn('2025-03-10T05:00:00Z', '2025-03-17T09:00:00Z');
  assert.equal(getLaunchRhythm(sundayNightThenMonday), null);
});

test('getLaunchRhythm falls back to distinct months when no weeks are back to back', () => {
  const launches = launchesOn(
    '2025-01-07T16:00:00Z',
    '2025-01-21T16:00:00Z',
    '2025-04-08T16:00:00Z',
    '2025-07-15T16:00:00Z',
    '2025-11-11T16:00:00Z',
  );
  assert.deepEqual(getLaunchRhythm(launches), { kind: 'months', months: 4 });
});

test('getLaunchRhythm skips a year whose launches share one month without a streak', () => {
  const launches = launchesOn('2025-05-06T16:00:00Z', '2025-05-27T16:00:00Z');
  assert.equal(getLaunchRhythm(launches), null);
});

test('getLaunchRhythm reads months in Product Hunt time', () => {
  const launches = launchesOn('2025-02-01T05:00:00Z', '2025-02-20T16:00:00Z');
  assert.deepEqual(getLaunchRhythm(launches), { kind: 'months', months: 2 });
});

test('getLaunchRhythmCopy reads as a sentence for each rhythm', () => {
  assert.deepEqual(getLaunchRhythmCopy({ kind: 'streak', weeks: 3 }), {
    label: 'Longest streak',
    value: 3,
    sub: 'weeks in a row',
  });
  assert.deepEqual(getLaunchRhythmCopy({ kind: 'months', months: 4 }), {
    label: 'You launched in',
    value: 4,
    sub: 'different months',
  });
});
