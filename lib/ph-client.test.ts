import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

import { PH_GRAPHQL_URL, postPhGraphql } from './ph-client';

const TOKEN = 'secret-token';
const QUERY = 'query Test { viewer { id } }';
const VARIABLES = { first: 20 };
const STATUS_OK = 200;
const STATUS_UNAUTHORIZED = 401;

type FetchCall = { url: string; init: RequestInit };

const createFakeFetch = (respond: () => Promise<Response>) => {
  const calls: FetchCall[] = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    calls.push({ url: String(input), init: init ?? {} });
    return respond();
  };
  return { fakeFetch, calls };
};

describe('postPhGraphql', () => {
  beforeEach(() => {
    mock.method(console, 'error', () => undefined);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it('posts the query as JSON with a bearer token', async () => {
    const { fakeFetch, calls } = createFakeFetch(async () =>
      Response.json({ data: {} }, { status: STATUS_OK }),
    );

    await postPhGraphql(TOKEN, { query: QUERY, variables: VARIABLES }, fakeFetch);

    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, PH_GRAPHQL_URL);
    assert.equal(calls[0].init.method, 'POST');
    assert.deepEqual(calls[0].init.headers, {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    });
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
      query: QUERY,
      variables: VARIABLES,
    });
  });

  it('returns ph_error on a network failure without logging the token', async () => {
    const { fakeFetch } = createFakeFetch(async () => {
      throw new Error('offline');
    });

    const result = await postPhGraphql(TOKEN, { query: QUERY }, fakeFetch);

    assert.deepEqual(result, { ok: false, error: 'ph_error' });
    const logged = JSON.stringify(
      (console.error as unknown as ReturnType<typeof mock.fn>).mock.calls.map(
        (call) => call.arguments.map(String),
      ),
    );
    assert.equal(logged.includes(TOKEN), false);
  });

  it('returns ok with the status and no body on a non-2xx response', async () => {
    const { fakeFetch } = createFakeFetch(async () =>
      new Response('nope', { status: STATUS_UNAUTHORIZED }),
    );

    const result = await postPhGraphql(TOKEN, { query: QUERY }, fakeFetch);

    assert.deepEqual(result, {
      ok: true,
      status: STATUS_UNAUTHORIZED,
      body: undefined,
    });
  });

  it('returns the parsed body on a 200 response', async () => {
    const body = { data: { viewer: { user: { username: 'maker' } } } };
    const { fakeFetch } = createFakeFetch(async () =>
      Response.json(body, { status: STATUS_OK }),
    );

    const result = await postPhGraphql(TOKEN, { query: QUERY }, fakeFetch);

    assert.deepEqual(result, { ok: true, status: STATUS_OK, body });
  });

  it('returns ph_error when a 200 response is not valid JSON', async () => {
    const { fakeFetch } = createFakeFetch(async () =>
      new Response('<html>', { status: STATUS_OK }),
    );

    const result = await postPhGraphql(TOKEN, { query: QUERY }, fakeFetch);

    assert.deepEqual(result, { ok: false, error: 'ph_error' });
  });
});
