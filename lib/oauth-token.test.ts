import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { afterEach, describe, it, mock } from 'node:test';
import { inspect } from 'node:util';

import {
  exchangeCodeForToken,
  PH_REVOKE_URL,
  revokeAccessToken,
  shouldRetryTokenExchangeAsJson,
} from './oauth';

const TEST_CLIENT_ID = 'cid';
const TEST_CLIENT_SECRET = 'sec';
const TEST_APP_URL = 'http://localhost:3000/';
const TEST_SESSION_SECRET_BYTES = 32;
const TEST_ACCESS_TOKEN = 'ph-access-credential';
const FORM_CONTENT_TYPE = 'application/x-www-form-urlencoded';
const JSON_CONTENT_TYPE = 'application/json';
const STATUS_OK = 200;
const STATUS_BAD_REQUEST = 400;
const STATUS_UNAUTHORIZED = 401;
const STATUS_FORBIDDEN = 403;
const STATUS_UNSUPPORTED_MEDIA_TYPE = 415;
const STATUS_SERVER_ERROR = 500;
const FIRST_CALL = 0;
const EXPECTED_REVOKE_URL = 'https://api.producthunt.com/v2/oauth/revoke';
const HTML_CONTENT_TYPE = 'text/html';
const NON_JSON_BODY = '<html>maintenance</html>';
const TEST_CODE = 'code-value';
const TEST_VERIFIER = 'verifier-value';
const FORBIDDEN_LOG_VALUES = [TEST_CLIENT_SECRET, TEST_ACCESS_TOKEN];

process.env.PH_CLIENT_ID = TEST_CLIENT_ID;
process.env.PH_CLIENT_SECRET = TEST_CLIENT_SECRET;
process.env.APP_URL = TEST_APP_URL;
process.env.SESSION_SECRET = randomBytes(TEST_SESSION_SECRET_BYTES).toString('base64');

type TFetchCall = { url: string; init: RequestInit };

const originalFetch = globalThis.fetch;

function stubFetch(respond: () => Response): TFetchCall[] {
  const calls: TFetchCall[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init: init ?? {} });
    return respond();
  }) as typeof fetch;
  return calls;
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': JSON_CONTENT_TYPE },
  });
}

function serializeLoggedArguments(args: unknown[]): string {
  return args.map(arg => inspect(arg, { depth: null })).join(' ');
}

describe('shouldRetryTokenExchangeAsJson', () => {
  it('retries on a 415 whatever the body says', () => {
    assert.equal(shouldRetryTokenExchangeAsJson(STATUS_UNSUPPORTED_MEDIA_TYPE, {}), true);
  });

  it('retries on a 400 that says a required parameter is missing', () => {
    assert.equal(
      shouldRetryTokenExchangeAsJson(STATUS_BAD_REQUEST, {
        error: 'invalid_request',
        description: 'Missing required parameter: grant_type.',
      }),
      true,
    );
  });

  it('retries on a 400 that names an unsupported content type', () => {
    assert.equal(
      shouldRetryTokenExchangeAsJson(STATUS_BAD_REQUEST, {
        error: 'invalid_request',
        description: 'Unsupported Content-Type',
      }),
      true,
    );
  });

  it('retries on a 400 whose error is unsupported_media_type', () => {
    assert.equal(
      shouldRetryTokenExchangeAsJson(STATUS_BAD_REQUEST, { error: 'unsupported_media_type' }),
      true,
    );
  });

  it('does not retry a rejected or reused code', () => {
    assert.equal(
      shouldRetryTokenExchangeAsJson(STATUS_BAD_REQUEST, {
        error: 'invalid_grant',
        description: 'The provided authorization grant is invalid, expired, revoked.',
      }),
      false,
    );
  });

  it('does not retry a 400 with no error body', () => {
    assert.equal(shouldRetryTokenExchangeAsJson(STATUS_BAD_REQUEST, {}), false);
  });

  it('does not retry an invalid_request about something else', () => {
    assert.equal(
      shouldRetryTokenExchangeAsJson(STATUS_BAD_REQUEST, {
        error: 'invalid_request',
        description: 'Code verifier does not match.',
      }),
      false,
    );
  });

  it('does not retry other statuses', () => {
    assert.equal(
      shouldRetryTokenExchangeAsJson(STATUS_UNAUTHORIZED, { error: 'invalid_client' }),
      false,
    );
    assert.equal(shouldRetryTokenExchangeAsJson(STATUS_SERVER_ERROR, {}), false);
  });
});

describe('revokeAccessToken', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('points at the Product Hunt revoke endpoint', () => {
    assert.equal(PH_REVOKE_URL, EXPECTED_REVOKE_URL);
  });

  it('posts the token with client credentials as a form and returns true', async () => {
    const calls = stubFetch(() => jsonResponse({}, STATUS_OK));

    assert.equal(await revokeAccessToken(TEST_ACCESS_TOKEN), true);

    assert.equal(calls.length, 1);
    assert.equal(calls[FIRST_CALL].url, EXPECTED_REVOKE_URL);
    assert.equal(calls[FIRST_CALL].init.method, 'POST');
    assert.ok(calls[FIRST_CALL].init.signal instanceof AbortSignal);
    const headers = new Headers(calls[FIRST_CALL].init.headers);
    assert.equal(headers.get('content-type'), FORM_CONTENT_TYPE);
    const body = new URLSearchParams(String(calls[FIRST_CALL].init.body));
    assert.equal(body.get('token'), TEST_ACCESS_TOKEN);
    assert.equal(body.get('client_id'), TEST_CLIENT_ID);
    assert.equal(body.get('client_secret'), TEST_CLIENT_SECRET);
  });

  it('logs the status and PH error, not the token, when revoke is refused', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    stubFetch(() => jsonResponse({ error: 'unauthorized_client' }, STATUS_FORBIDDEN));

    assert.equal(await revokeAccessToken(TEST_ACCESS_TOKEN), false);

    assert.equal(errorLog.mock.callCount(), 1);
    const logged = serializeLoggedArguments(errorLog.mock.calls[FIRST_CALL].arguments);
    assert.ok(logged.includes(String(STATUS_FORBIDDEN)));
    assert.ok(logged.includes('unauthorized_client'));
    for (const secret of FORBIDDEN_LOG_VALUES) {
      assert.ok(!logged.includes(secret), `log leaked ${secret}`);
    }
    errorLog.mock.restore();
  });

  it('logs and returns false when the request fails', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    globalThis.fetch = (async () => {
      throw new Error('network down');
    }) as typeof fetch;

    assert.equal(await revokeAccessToken(TEST_ACCESS_TOKEN), false);

    assert.equal(errorLog.mock.callCount(), 1);
    errorLog.mock.restore();
  });
});

describe('exchangeCodeForToken with an unreadable success body', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('logs the status and returns null when a 200 body is not JSON', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    stubFetch(
      () =>
        new Response(NON_JSON_BODY, {
          status: STATUS_OK,
          headers: { 'Content-Type': HTML_CONTENT_TYPE },
        }),
    );

    const token = await exchangeCodeForToken({ code: TEST_CODE, codeVerifier: TEST_VERIFIER });

    assert.equal(token, null);
    assert.equal(errorLog.mock.callCount(), 1);
    const logged = serializeLoggedArguments(errorLog.mock.calls[FIRST_CALL].arguments);
    assert.ok(logged.includes(String(STATUS_OK)));
    for (const secret of [...FORBIDDEN_LOG_VALUES, TEST_CODE, TEST_VERIFIER]) {
      assert.ok(!logged.includes(secret), `log leaked ${secret}`);
    }
    errorLog.mock.restore();
  });
});
