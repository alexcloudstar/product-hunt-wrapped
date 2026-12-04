import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { classifyPhResponse, classifyViewerUsername, type TPhViewerPage } from './ph-response';

const STATUS_OK = 200;
const STATUS_UNAUTHORIZED = 401;
const STATUS_NOT_FOUND = 404;
const STATUS_RATE_LIMITED = 429;
const STATUS_SERVER_ERROR = 500;
const NUMERIC_USERNAME = 42;
const RESET_IN_SECONDS = 848;
const COMPLEXITY_MESSAGE = 'Query has complexity of 1126, which exceeds max complexity of 1000';

const UNAUTHENTICATED = { ok: false, error: 'unauthenticated' };
const RATE_LIMITED = { ok: false, error: 'rate_limited' };
const PH_ERROR = { ok: false, error: 'ph_error' };

const RATE_LIMIT_BODY = {
  data: null,
  errors: [{ error: 'rate_limit_reached', details: { reset_in: RESET_IN_SECONDS } }],
};
const COMPLEXITY_BODY = { errors: [{ message: COMPLEXITY_MESSAGE }] };

function buildPageBody(
  username: unknown,
  madePosts: unknown,
  headline?: unknown,
  userOverrides: Record<string, unknown> = {},
): unknown {
  return {
    data: {
      viewer: {
        user: {
          username,
          headline,
          name: 'Maker',
          profileImage: 'https://example.com/a.png',
          createdAt: '2020-01-01T00:00:00Z',
          votedPosts: { totalCount: 3 },
          submittedPosts: { totalCount: 2 },
          madePosts,
          ...userOverrides,
        },
      },
    },
  };
}

const VALID_MADE_POSTS = {
  totalCount: 0,
  pageInfo: { hasNextPage: false, endCursor: null },
  nodes: [],
};

const VALID_LAUNCH = {
  id: '1',
  name: 'Launch',
  tagline: 'Does things',
  slug: 'launch',
  url: 'https://www.producthunt.com/posts/launch',
  featuredAt: '2026-03-01T08:00:00Z',
  scheduledAt: null,
  createdAt: '2026-02-28T08:00:00Z',
  votesCount: 120,
  commentsCount: 8,
  dailyRank: 3,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
  topics: { nodes: [{ name: 'Developer Tools' }] },
};

const NO_TEXT = '';

function readPage(body: unknown): TPhViewerPage {
  const result = classifyPhResponse(STATUS_OK, body);
  assert.ok(result.ok);
  return result.page;
}

function buildUsernameBody(username: unknown): unknown {
  return { data: { viewer: { user: { username } } } };
}

describe('classifyPhResponse', () => {
  it('maps 401 to unauthenticated', () => {
    assert.deepEqual(classifyPhResponse(STATUS_UNAUTHORIZED, {}), UNAUTHENTICATED);
  });

  it('maps 401 to unauthenticated when there is no body', () => {
    assert.deepEqual(classifyPhResponse(STATUS_UNAUTHORIZED, undefined), UNAUTHENTICATED);
  });

  it('maps 429 to rate_limited', () => {
    assert.deepEqual(classifyPhResponse(STATUS_RATE_LIMITED, {}), RATE_LIMITED);
  });

  it('maps 500 to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_SERVER_ERROR, {}), PH_ERROR);
  });

  it('maps 404 to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_NOT_FOUND, {}), PH_ERROR);
  });

  it('maps a 200 with a generic errors key to ph_error', () => {
    const body = {
      errors: [{ message: 'boom' }],
      ...(buildPageBody('maker', VALID_MADE_POSTS) as object),
    };
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), PH_ERROR);
  });

  it('maps a 200 rate_limit_reached error body to rate_limited', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, RATE_LIMIT_BODY), RATE_LIMITED);
  });

  it('maps a 200 complexity error body to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, COMPLEXITY_BODY), PH_ERROR);
  });

  it('maps a 200 with null data to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, { data: null }), PH_ERROR);
  });

  it('maps a 200 with no viewer user to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, { data: { viewer: {} } }), PH_ERROR);
  });

  it('maps a 200 with a numeric username to ph_error', () => {
    const body = buildPageBody(NUMERIC_USERNAME, VALID_MADE_POSTS);
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), PH_ERROR);
  });

  it('maps a 200 with an empty username to ph_error', () => {
    const body = buildPageBody('', VALID_MADE_POSTS);
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), PH_ERROR);
  });

  it('maps a 200 with missing madePosts pageInfo to ph_error', () => {
    const body = buildPageBody('maker', { totalCount: 0, nodes: [] });
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), PH_ERROR);
  });

  it('maps a 200 with a string body to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, 'nope'), PH_ERROR);
  });

  it('maps a 200 with a null body to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, null), PH_ERROR);
  });

  it('accepts a page with a null headline', () => {
    const result = classifyPhResponse(STATUS_OK, buildPageBody('maker', VALID_MADE_POSTS, null));
    assert.equal(result.ok, true);
  });

  it('accepts a page with a string headline', () => {
    const result = classifyPhResponse(
      STATUS_OK,
      buildPageBody('maker', VALID_MADE_POSTS, 'Building things'),
    );
    assert.equal(result.ok, true);
  });

  it('accepts a page with no headline', () => {
    const result = classifyPhResponse(STATUS_OK, buildPageBody('maker', VALID_MADE_POSTS));
    assert.equal(result.ok, true);
  });

  it('accepts a page whose launch nodes match the Launch shape', () => {
    const madePosts = { ...VALID_MADE_POSTS, totalCount: 1, nodes: [VALID_LAUNCH] };
    assert.equal(classifyPhResponse(STATUS_OK, buildPageBody('maker', madePosts)).ok, true);
  });

  it('accepts a launch node without topics', () => {
    const { topics, ...launchWithoutTopics } = VALID_LAUNCH;
    assert.ok(topics);
    const madePosts = { ...VALID_MADE_POSTS, totalCount: 1, nodes: [launchWithoutTopics] };
    assert.equal(classifyPhResponse(STATUS_OK, buildPageBody('maker', madePosts)).ok, true);
  });

  it('maps a 200 with a launch node missing its vote count to ph_error', () => {
    const madePosts = {
      ...VALID_MADE_POSTS,
      totalCount: 1,
      nodes: [{ ...VALID_LAUNCH, votesCount: null }],
    };
    assert.deepEqual(classifyPhResponse(STATUS_OK, buildPageBody('maker', madePosts)), PH_ERROR);
  });

  it('maps a 200 with a launch node holding a string rank to ph_error', () => {
    const madePosts = {
      ...VALID_MADE_POSTS,
      totalCount: 1,
      nodes: [{ ...VALID_LAUNCH, dailyRank: '1' }],
    };
    assert.deepEqual(classifyPhResponse(STATUS_OK, buildPageBody('maker', madePosts)), PH_ERROR);
  });

  it('maps a 200 with a non-object launch node to ph_error', () => {
    const madePosts = { ...VALID_MADE_POSTS, totalCount: 1, nodes: [null] };
    assert.deepEqual(classifyPhResponse(STATUS_OK, buildPageBody('maker', madePosts)), PH_ERROR);
  });

  it('maps a 200 without a voted posts count to ph_error', () => {
    const body = buildPageBody('maker', VALID_MADE_POSTS, null, { votedPosts: {} });
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), PH_ERROR);
  });

  it('maps a 200 with a non-string name to ph_error', () => {
    const body = buildPageBody('maker', VALID_MADE_POSTS, null, { name: null });
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), PH_ERROR);
  });

  it('maps a 200 with a numeric end cursor to ph_error', () => {
    const madePosts = { ...VALID_MADE_POSTS, pageInfo: { hasNextPage: false, endCursor: 7 } };
    assert.deepEqual(classifyPhResponse(STATUS_OK, buildPageBody('maker', madePosts)), PH_ERROR);
  });

  it('returns an equal page for a fully valid 200', () => {
    const madePosts = { ...VALID_MADE_POSTS, totalCount: 1, nodes: [VALID_LAUNCH] };
    const body = buildPageBody('maker', madePosts, 'Building things');
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), { ok: true, page: body });
  });

  it('loads a null or missing profile image as an empty avatar', () => {
    for (const profileImage of [null, undefined]) {
      const body = buildPageBody('maker', VALID_MADE_POSTS, null, { profileImage });
      assert.equal(readPage(body).data.viewer.user.profileImage, NO_TEXT);
    }
  });

  it('loads a missing headline as null', () => {
    assert.equal(
      readPage(buildPageBody('maker', VALID_MADE_POSTS)).data.viewer.user.headline,
      null,
    );
  });

  it('loads null launch text fields as empty text', () => {
    const launch = { ...VALID_LAUNCH, tagline: null, slug: null, url: undefined };
    const madePosts = { ...VALID_MADE_POSTS, totalCount: 1, nodes: [launch] };
    const [node] = readPage(buildPageBody('maker', madePosts)).data.viewer.user.madePosts.nodes;
    assert.deepEqual([node.tagline, node.slug, node.url], [NO_TEXT, NO_TEXT, NO_TEXT]);
  });

  it('drops null topics and topic nodes without a name', () => {
    const launches = [
      { ...VALID_LAUNCH, topics: null },
      { ...VALID_LAUNCH, topics: { nodes: [{ name: null }, { name: 'AI' }] } },
    ];
    const madePosts = { ...VALID_MADE_POSTS, totalCount: 2, nodes: launches };
    const nodes = readPage(buildPageBody('maker', madePosts)).data.viewer.user.madePosts.nodes;
    assert.equal(nodes[0].topics, undefined);
    assert.deepEqual(nodes[1].topics, { nodes: [{ name: 'AI' }] });
  });

  it('maps a 200 with a launch node missing its id or created date to ph_error', () => {
    for (const broken of [{ id: null }, { createdAt: undefined }]) {
      const madePosts = {
        ...VALID_MADE_POSTS,
        totalCount: 1,
        nodes: [{ ...VALID_LAUNCH, ...broken }],
      };
      assert.deepEqual(classifyPhResponse(STATUS_OK, buildPageBody('maker', madePosts)), PH_ERROR);
    }
  });
});

describe('classifyViewerUsername', () => {
  it('returns the username for a valid 200', () => {
    assert.deepEqual(classifyViewerUsername(STATUS_OK, buildUsernameBody('maker')), {
      ok: true,
      username: 'maker',
    });
  });

  it('maps 401 to unauthenticated', () => {
    assert.deepEqual(classifyViewerUsername(STATUS_UNAUTHORIZED, undefined), UNAUTHENTICATED);
  });

  it('maps 429 to rate_limited', () => {
    assert.deepEqual(classifyViewerUsername(STATUS_RATE_LIMITED, {}), RATE_LIMITED);
  });

  it('maps a 200 rate_limit_reached error body to rate_limited', () => {
    assert.deepEqual(classifyViewerUsername(STATUS_OK, RATE_LIMIT_BODY), RATE_LIMITED);
  });

  it('maps a 200 complexity error body to ph_error', () => {
    assert.deepEqual(classifyViewerUsername(STATUS_OK, COMPLEXITY_BODY), PH_ERROR);
  });

  it('maps a 200 with a numeric username to ph_error', () => {
    assert.deepEqual(
      classifyViewerUsername(STATUS_OK, buildUsernameBody(NUMERIC_USERNAME)),
      PH_ERROR,
    );
  });

  it('maps a 200 with an empty username to ph_error', () => {
    assert.deepEqual(classifyViewerUsername(STATUS_OK, buildUsernameBody('')), PH_ERROR);
  });

  it('maps 500 to ph_error', () => {
    assert.deepEqual(classifyViewerUsername(STATUS_SERVER_ERROR, {}), PH_ERROR);
  });
});
