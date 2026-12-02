import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { classifyPhResponse } from './ph-response';

const STATUS_OK = 200;
const STATUS_UNAUTHORIZED = 401;
const STATUS_NOT_FOUND = 404;
const STATUS_RATE_LIMITED = 429;
const STATUS_SERVER_ERROR = 500;
const NUMERIC_USERNAME = 42;

const UNAUTHENTICATED = { ok: false, error: 'unauthenticated' };
const RATE_LIMITED = { ok: false, error: 'rate_limited' };
const PH_ERROR = { ok: false, error: 'ph_error' };

function buildBody(username: unknown): unknown {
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

  it('maps a 200 with an errors key to ph_error', () => {
    const body = { errors: [{ message: 'boom' }], ...(buildBody('maker') as object) };
    assert.deepEqual(classifyPhResponse(STATUS_OK, body), PH_ERROR);
  });

  it('maps a 200 with null data to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, { data: null }), PH_ERROR);
  });

  it('maps a 200 with no viewer user to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, { data: { viewer: {} } }), PH_ERROR);
  });

  it('maps a 200 with a numeric username to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, buildBody(NUMERIC_USERNAME)), PH_ERROR);
  });

  it('maps a 200 with a string body to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, 'nope'), PH_ERROR);
  });

  it('maps a 200 with a null body to ph_error', () => {
    assert.deepEqual(classifyPhResponse(STATUS_OK, null), PH_ERROR);
  });

  it('returns ok with the same body object for a valid 200', () => {
    const body = buildBody('maker');
    const result = classifyPhResponse(STATUS_OK, body);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data, body);
    }
  });
});
