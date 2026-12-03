import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPublicProfile,
  normalizeUsername,
  type PublicSnapshotRow,
} from './public-profile';

const USERNAME = 'alex';
const CURRENT_YEAR = 2026;
const CONSENT_DATE = new Date('2026-11-01T00:00:00Z');
const REVEAL_DATE = new Date('2026-12-01T00:00:00Z');
const consentedMaker = { optedOut: false, publicConsentAt: CONSENT_DATE };

const makeRow = (overrides: Partial<PublicSnapshotRow> = {}): PublicSnapshotRow => ({
  year: 2025,
  launches: 3,
  votesReceived: 420,
  comments: 57,
  numberOneCount: 1,
  bestDailyRank: 1,
  bestYearlyRank: 88,
  name: 'Alex',
  headline: 'Builds things',
  avatarUrl: 'https://example.com/avatar.png',
  bestLaunchThumbnailUrl: 'https://example.com/logo.png',
  revealedAt: null,
  ...overrides,
});

test('no maker is not found', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: null,
    rows: [makeRow()],
    currentYear: CURRENT_YEAR,
  });
  assert.deepEqual(result, { status: 'not_found' });
});

test('opted-out maker is not found', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: { optedOut: true, publicConsentAt: CONSENT_DATE },
    rows: [makeRow()],
    currentYear: CURRENT_YEAR,
  });
  assert.deepEqual(result, { status: 'not_found' });
});

test('maker without public consent is not found', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: { optedOut: false, publicConsentAt: null },
    rows: [makeRow()],
    currentYear: CURRENT_YEAR,
  });
  assert.deepEqual(result, { status: 'not_found' });
});

test('unrevealed current year is hidden and past years stay', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: consentedMaker,
    rows: [makeRow({ year: 2025 }), makeRow({ year: 2026 })],
    currentYear: CURRENT_YEAR,
  });
  assert.equal(result.status, 'found');
  if (result.status !== 'found') return;
  assert.deepEqual(
    result.maker.years.map((summary) => summary.year),
    [2025]
  );
});

test('revealed current year is shown newest first', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: consentedMaker,
    rows: [makeRow({ year: 2025 }), makeRow({ year: 2026, revealedAt: REVEAL_DATE })],
    currentYear: CURRENT_YEAR,
  });
  assert.equal(result.status, 'found');
  if (result.status !== 'found') return;
  assert.deepEqual(
    result.maker.years.map((summary) => summary.year),
    [2026, 2025]
  );
});

test('only an unrevealed current year row is not found', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: consentedMaker,
    rows: [makeRow({ year: 2026 })],
    currentYear: CURRENT_YEAR,
  });
  assert.deepEqual(result, { status: 'not_found' });
});

test('no rows is not found', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: consentedMaker,
    rows: [],
    currentYear: CURRENT_YEAR,
  });
  assert.deepEqual(result, { status: 'not_found' });
});

test('row maps to a year summary', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: consentedMaker,
    rows: [makeRow()],
    currentYear: CURRENT_YEAR,
  });
  assert.equal(result.status, 'found');
  if (result.status !== 'found') return;
  assert.deepEqual(result.maker.years, [
    {
      year: 2025,
      launches: 3,
      upvotes: 420,
      comments: 57,
      numberOneCount: 1,
      bestDailyRank: 1,
      bestYearlyRank: 88,
      bestLaunchThumbnailUrl: 'https://example.com/logo.png',
    },
  ]);
});

test('identity comes from the newest visible row, not a hidden one', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: consentedMaker,
    rows: [
      makeRow({ year: 2024, name: 'Old Name', headline: 'Old', avatarUrl: 'old.png' }),
      makeRow({ year: 2025, name: 'New Name', headline: 'New', avatarUrl: 'new.png' }),
      makeRow({ year: 2026, name: 'Hidden', headline: 'Hidden', avatarUrl: 'hidden.png' }),
    ],
    currentYear: CURRENT_YEAR,
  });
  assert.equal(result.status, 'found');
  if (result.status !== 'found') return;
  assert.equal(result.maker.username, USERNAME);
  assert.equal(result.maker.name, 'New Name');
  assert.equal(result.maker.headline, 'New');
  assert.equal(result.maker.avatarUrl, 'new.png');
  assert.deepEqual(
    result.maker.years.map((summary) => summary.year),
    [2025, 2024]
  );
});

test('null ranks and thumbnail survive the mapping', () => {
  const result = buildPublicProfile({
    username: USERNAME,
    maker: consentedMaker,
    rows: [
      makeRow({
        bestDailyRank: null,
        bestYearlyRank: null,
        bestLaunchThumbnailUrl: null,
        name: null,
        headline: null,
        avatarUrl: null,
      }),
    ],
    currentYear: CURRENT_YEAR,
  });
  assert.equal(result.status, 'found');
  if (result.status !== 'found') return;
  assert.equal(result.maker.years[0].bestDailyRank, null);
  assert.equal(result.maker.years[0].bestYearlyRank, null);
  assert.equal(result.maker.years[0].bestLaunchThumbnailUrl, null);
  assert.equal(result.maker.name, null);
});

test('buildPublicProfile keeps the stored username casing verbatim', () => {
  const storedUsername = 'AlexCloudStar';
  const result = buildPublicProfile({
    username: storedUsername,
    maker: consentedMaker,
    rows: [makeRow()],
    currentYear: CURRENT_YEAR,
  });
  assert.equal(result.status, 'found');
  if (result.status !== 'found') return;
  assert.equal(result.maker.username, storedUsername);
});

test('normalizeUsername lowercases and strips one leading @', () => {
  assert.equal(normalizeUsername('@AlexCloudStar'), 'alexcloudstar');
  assert.equal(normalizeUsername('alex_1'), 'alex_1');
});

test('normalizeUsername decodes a percent-encoded @', () => {
  assert.equal(normalizeUsername('%40alex'), 'alex');
});

test('normalizeUsername rejects invalid input', () => {
  assert.equal(normalizeUsername('bad name'), null);
  assert.equal(normalizeUsername(''), null);
  assert.equal(normalizeUsername('@'), null);
  assert.equal(normalizeUsername('a/b'), null);
  assert.equal(normalizeUsername('@@alex'), null);
});

test('normalizeUsername rejects malformed percent encoding', () => {
  assert.equal(normalizeUsername('%E0%A4%A'), null);
  assert.equal(normalizeUsername('%'), null);
});

test('normalizeUsername rejects names over 255 characters', () => {
  assert.equal(normalizeUsername('a'.repeat(255)), 'a'.repeat(255));
  assert.equal(normalizeUsername('a'.repeat(256)), null);
});
