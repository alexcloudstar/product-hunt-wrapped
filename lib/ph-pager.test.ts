import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { collectWrapData } from './ph-pager';
import type { PhPageResult } from './ph-response';
import type { Launch } from './year-stats';

const PAGE_SIZE = 20;
const VOTED_COUNT = 11;
const HUNTED_COUNT = 7;
const TWO_PAGES = 2;
const THREE_PAGES = 3;
const MAX_PAGES_DEFAULT = 25;
const HEADLINE = 'Building things';

function buildLaunch(index: number): Launch {
  return {
    id: String(index),
    name: `Launch ${index}`,
    tagline: 'tagline',
    slug: `launch-${index}`,
    url: `https://example.com/${index}`,
    featuredAt: '2026-03-01T08:00:00Z',
    scheduledAt: null,
    createdAt: '2026-02-28T08:00:00Z',
    votesCount: index,
    commentsCount: 0,
    dailyRank: null,
    weeklyRank: null,
    monthlyRank: null,
    yearlyRank: null,
  };
}

function buildLaunches(start: number, count: number): Launch[] {
  return Array.from({ length: count }, (_, offset) => buildLaunch(start + offset));
}

function buildPage(
  nodes: Launch[],
  endCursor: string | null,
  hasNextPage: boolean,
  username = 'maker',
  headline: string | null = HEADLINE,
): PhPageResult {
  return {
    ok: true,
    page: {
      data: {
        viewer: {
          user: {
            username,
            headline,
            name: 'Maker',
            profileImage: 'https://example.com/a.png',
            createdAt: '2020-01-01T00:00:00Z',
            votedPosts: { totalCount: VOTED_COUNT },
            submittedPosts: { totalCount: HUNTED_COUNT },
            madePosts: {
              totalCount: nodes.length,
              pageInfo: { hasNextPage, endCursor },
              nodes,
            },
          },
        },
      },
    },
  };
}

function buildFetcher(pages: PhPageResult[]) {
  const cursors: (string | null)[] = [];
  const fetchPage = async (after: string | null): Promise<PhPageResult> => {
    cursors.push(after);
    return pages[cursors.length - 1];
  };
  return { cursors, fetchPage };
}

describe('collectWrapData', () => {
  it('makes one request when the first page has no next page', async () => {
    const { cursors, fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), null, false),
    ]);
    const result = await collectWrapData(fetchPage, MAX_PAGES_DEFAULT);
    assert.deepEqual(cursors, [null]);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.launches.length, PAGE_SIZE);
      assert.equal(result.data.isTruncated, false);
    }
  });

  it('reads a second page and returns all launches with the profile from page 1', async () => {
    const { cursors, fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), 'c1', true),
      buildPage(buildLaunches(PAGE_SIZE, 1), null, false, 'other'),
    ]);
    const result = await collectWrapData(fetchPage, MAX_PAGES_DEFAULT);
    assert.deepEqual(cursors, [null, 'c1']);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.launches.length, PAGE_SIZE + 1);
      assert.equal(result.data.isTruncated, false);
      assert.deepEqual(result.data.profile, {
        username: 'maker',
        name: 'Maker',
        headline: HEADLINE,
        profileImage: 'https://example.com/a.png',
        createdAt: '2020-01-01T00:00:00Z',
        votedCount: VOTED_COUNT,
        huntedCount: HUNTED_COUNT,
      });
    }
  });

  it('stores a null headline when the page has none', async () => {
    const page = buildPage(buildLaunches(0, 1), null, false);
    if (page.ok) {
      delete (page.page.data.viewer.user as { headline?: string | null }).headline;
    }
    const { fetchPage } = buildFetcher([page]);
    const result = await collectWrapData(fetchPage, MAX_PAGES_DEFAULT);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.profile.headline, null);
    }
  });

  it('stores a null headline when the page headline is null', async () => {
    const { fetchPage } = buildFetcher([buildPage(buildLaunches(0, 1), null, false, 'maker', null)]);
    const result = await collectWrapData(fetchPage, MAX_PAGES_DEFAULT);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.profile.headline, null);
    }
  });

  it('passes null first and the exact endCursor strings after', async () => {
    const { cursors, fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), 'cursor-one', true),
      buildPage(buildLaunches(PAGE_SIZE, PAGE_SIZE), 'cursor-two', true),
      buildPage(buildLaunches(PAGE_SIZE * TWO_PAGES, 1), null, false),
    ]);
    const result = await collectWrapData(fetchPage, MAX_PAGES_DEFAULT);
    assert.deepEqual(cursors, [null, 'cursor-one', 'cursor-two']);
    assert.equal(result.ok, true);
  });

  it('returns the error and no partial data when page 2 is rate limited', async () => {
    const { fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), 'c1', true),
      { ok: false, error: 'rate_limited' },
    ]);
    const result = await collectWrapData(fetchPage, MAX_PAGES_DEFAULT);
    assert.deepEqual(result, { ok: false, error: 'rate_limited' });
  });

  it('returns the error when the first page fails', async () => {
    const { cursors, fetchPage } = buildFetcher([{ ok: false, error: 'unauthenticated' }]);
    const result = await collectWrapData(fetchPage, MAX_PAGES_DEFAULT);
    assert.deepEqual(cursors, [null]);
    assert.deepEqual(result, { ok: false, error: 'unauthenticated' });
  });

  it('stops at maxPages and flags truncation when more pages remain', async () => {
    const { cursors, fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), 'c1', true),
      buildPage(buildLaunches(PAGE_SIZE, PAGE_SIZE), 'c2', true),
      buildPage(buildLaunches(PAGE_SIZE * TWO_PAGES, PAGE_SIZE), null, false),
    ]);
    const result = await collectWrapData(fetchPage, TWO_PAGES);
    assert.equal(cursors.length, TWO_PAGES);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.isTruncated, true);
      assert.equal(result.data.launches.length, PAGE_SIZE * TWO_PAGES);
    }
  });

  it('does not flag truncation when the last allowed page has no next page', async () => {
    const { cursors, fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), 'c1', true),
      buildPage(buildLaunches(PAGE_SIZE, 1), null, false),
    ]);
    const result = await collectWrapData(fetchPage, TWO_PAGES);
    assert.equal(cursors.length, TWO_PAGES);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.isTruncated, false);
    }
  });

  it('stops when hasNextPage is true but the cursor is missing', async () => {
    const { cursors, fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), null, true),
      buildPage(buildLaunches(PAGE_SIZE, 1), null, false),
    ]);
    const result = await collectWrapData(fetchPage, THREE_PAGES);
    assert.equal(cursors.length, 1);
    assert.deepEqual(result, { ok: false, error: 'ph_error' });
  });

  it('stops when hasNextPage is true but the cursor is undefined', async () => {
    const page = buildPage(buildLaunches(0, PAGE_SIZE), null, true);
    if (page.ok) {
      page.page.data.viewer.user.madePosts.pageInfo = { hasNextPage: true } as never;
    }
    const { cursors, fetchPage } = buildFetcher([
      page,
      buildPage(buildLaunches(PAGE_SIZE, 1), null, false),
    ]);
    const result = await collectWrapData(fetchPage, THREE_PAGES);
    assert.equal(cursors.length, 1);
    assert.deepEqual(result, { ok: false, error: 'ph_error' });
  });

  it('stops when hasNextPage is true but the cursor is an empty string', async () => {
    const { cursors, fetchPage } = buildFetcher([
      buildPage(buildLaunches(0, PAGE_SIZE), '', true),
      buildPage(buildLaunches(PAGE_SIZE, 1), null, false),
    ]);
    const result = await collectWrapData(fetchPage, THREE_PAGES);
    assert.equal(cursors.length, 1);
    assert.deepEqual(result, { ok: false, error: 'ph_error' });
  });
});
