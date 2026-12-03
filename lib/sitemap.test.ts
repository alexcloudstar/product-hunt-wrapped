import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getSitemapEntries, getSitemapYears } from './sitemap';
import { WRAP_YEAR } from './year';

const SITE_URL = new URL('https://wrapped.example.com');
const PROFILE_PATH_PATTERN = /\/(@|u\/)/;

const urlsFor = (years: number[]): string[] =>
  getSitemapEntries(years, SITE_URL).map((entry) => entry.url);

describe('getSitemapEntries', () => {
  it('lists home, roadmap, then one leaderboard page per year', () => {
    assert.deepEqual(urlsFor([2026, 2025]), [
      'https://wrapped.example.com/',
      'https://wrapped.example.com/roadmap',
      'https://wrapped.example.com/leaderboard/2026',
      'https://wrapped.example.com/leaderboard/2025',
    ]);
  });

  it('still lists home and roadmap with no years', () => {
    assert.deepEqual(urlsFor([]), [
      'https://wrapped.example.com/',
      'https://wrapped.example.com/roadmap',
    ]);
  });

  it('never lists profile pages', () => {
    assert.ok(urlsFor([2026, 2025]).every((url) => !PROFILE_PATH_PATTERN.test(url)));
  });

  it('uses the given site origin', () => {
    const [entry] = getSitemapEntries([], new URL('https://other.example.org'));
    assert.equal(entry.url, 'https://other.example.org/');
  });
});

describe('getSitemapYears', () => {
  it('returns the years from the rows', () => {
    assert.deepEqual(
      getSitemapYears([
        { year: WRAP_YEAR, count: 4 },
        { year: WRAP_YEAR - 1, count: 2 },
      ]),
      [WRAP_YEAR, WRAP_YEAR - 1],
    );
  });

  it('adds the wrap year when missing', () => {
    assert.deepEqual(getSitemapYears([{ year: WRAP_YEAR - 1, count: 2 }]), [
      WRAP_YEAR,
      WRAP_YEAR - 1,
    ]);
  });

  it('falls back to the wrap year with no rows', () => {
    assert.deepEqual(getSitemapYears([]), [WRAP_YEAR]);
  });
});
