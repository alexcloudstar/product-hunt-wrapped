import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { classifyPhResponse, classifyViewerUsername } from './ph-response';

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

function buildPageBody(username: unknown, madePosts: unknown, headline?: unknown): unknown {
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

  it('returns ok with the same body object as page for a valid 200', () => {
    const body = buildPageBody('maker', VALID_MADE_POSTS);
    const result = classifyPhResponse(STATUS_OK, body);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.page, body);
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
