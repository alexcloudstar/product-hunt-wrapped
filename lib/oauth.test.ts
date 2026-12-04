import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { afterEach, describe, it, mock } from 'node:test';
import { inspect } from 'node:util';

import {
  buildAuthorizeUrl,
  createPkcePair,
  createState,
  exchangeCodeForToken,
  getRedirectUri,
  isAuthErrorCode,
  isSameOriginRequest,
} from './oauth';

const TEST_CLIENT_ID = 'cid';
const TEST_CLIENT_SECRET = 'sec';
const TEST_APP_URL = 'http://localhost:3000/';
const TEST_SESSION_SECRET_BYTES = 32;
const EXPECTED_REDIRECT_URI = 'http://localhost:3000/api/auth/callback';
const EXPECTED_AUTHORIZE_PREFIX = 'https://api.producthunt.com/v2/oauth/authorize?';
const EXPECTED_TOKEN_LENGTH = 43;
const BASE64_URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const FORM_CONTENT_TYPE = 'application/x-www-form-urlencoded';
const JSON_CONTENT_TYPE = 'application/json';
const STATUS_OK = 200;
const STATUS_BAD_REQUEST = 400;
const STATUS_UNSUPPORTED_MEDIA_TYPE = 415;
const STATUS_SERVER_ERROR = 500;
const MISSING_PARAMETER_BODY = {
  error: 'invalid_request',
  error_description: 'Missing required parameter: grant_type.',
};
const FORBIDDEN_LOG_VALUES = ['abc', 'ver', TEST_CLIENT_SECRET, 'tok'];
const FIRST_CALL = 0;
const SECOND_CALL = 1;

process.env.PH_CLIENT_ID = TEST_CLIENT_ID;
process.env.PH_CLIENT_SECRET = TEST_CLIENT_SECRET;
process.env.APP_URL = TEST_APP_URL;
process.env.SESSION_SECRET = randomBytes(TEST_SESSION_SECRET_BYTES).toString('base64');

type TFetchCall = { url: string; init: RequestInit };

const originalFetch = globalThis.fetch;

function stubFetch(responses: Array<() => Response | Promise<Response>>): TFetchCall[] {
  const calls: TFetchCall[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), init: init ?? {} });
    const respond = responses[calls.length - 1];
    if (!respond) {
      throw new Error('Unexpected fetch call');
    }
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

function assertNoSecretsLogged(logged: string): void {
  for (const secret of FORBIDDEN_LOG_VALUES) {
    assert.ok(!logged.includes(secret), `log leaked ${secret}`);
  }
}

function readHeader(init: RequestInit, name: string): string | null {
  return new Headers(init.headers).get(name);
}

describe('createState', () => {
  it('returns 43 base64url characters', () => {
    const state = createState();
    assert.equal(state.length, EXPECTED_TOKEN_LENGTH);
    assert.match(state, BASE64_URL_PATTERN);
  });

  it('returns a different value each call', () => {
    assert.notEqual(createState(), createState());
  });
});

describe('createPkcePair', () => {
  it('returns a 43 character base64url verifier', async () => {
    const { codeVerifier } = await createPkcePair();
    assert.equal(codeVerifier.length, EXPECTED_TOKEN_LENGTH);
    assert.match(codeVerifier, BASE64_URL_PATTERN);
  });

  it('returns the unpadded base64url SHA-256 of the verifier as the challenge', async () => {
    const { codeVerifier, codeChallenge } = await createPkcePair();
    const expected = createHash('sha256').update(codeVerifier).digest('base64url');
    assert.equal(codeChallenge, expected);
    assert.ok(!codeChallenge.includes('='));
  });
});

describe('getRedirectUri', () => {
  it('does not double the slash when APP_URL has a trailing slash', () => {
    assert.equal(getRedirectUri(), EXPECTED_REDIRECT_URI);
  });
});

describe('buildAuthorizeUrl', () => {
  it('points at Product Hunt with every OAuth parameter', () => {
    const url = buildAuthorizeUrl({ state: 's', codeChallenge: 'c' });
    assert.ok(url.startsWith(EXPECTED_AUTHORIZE_PREFIX));
    const { searchParams } = new URL(url);
    assert.equal(searchParams.get('client_id'), TEST_CLIENT_ID);
    assert.equal(searchParams.get('redirect_uri'), EXPECTED_REDIRECT_URI);
    assert.equal(searchParams.get('response_type'), 'code');
    assert.equal(searchParams.get('scope'), 'public private');
    assert.equal(searchParams.get('state'), 's');
    assert.equal(searchParams.get('code_challenge'), 'c');
    assert.equal(searchParams.get('code_challenge_method'), 'S256');
  });
});

describe('isAuthErrorCode', () => {
  it('accepts the three known codes', () => {
    assert.equal(isAuthErrorCode('denied'), true);
    assert.equal(isAuthErrorCode('expired'), true);
    assert.equal(isAuthErrorCode('failed'), true);
  });

  it('rejects anything else', () => {
    assert.equal(isAuthErrorCode('x'), false);
    assert.equal(isAuthErrorCode(undefined), false);
    assert.equal(isAuthErrorCode('<script>'), false);
  });
});

describe('isSameOriginRequest', () => {
  const APP_ORIGIN = 'http://localhost:3000';
  const FOREIGN_ORIGIN = 'https://evil.example';

  it('accepts a same-origin Sec-Fetch-Site header', () => {
    assert.equal(
      isSameOriginRequest({ origin: null, secFetchSite: 'same-origin', appOrigin: APP_ORIGIN }),
      true,
    );
  });

  it('accepts a matching Origin header', () => {
    assert.equal(
      isSameOriginRequest({ origin: APP_ORIGIN, secFetchSite: null, appOrigin: APP_ORIGIN }),
      true,
    );
  });

  it('rejects a foreign Origin header', () => {
    assert.equal(
      isSameOriginRequest({ origin: FOREIGN_ORIGIN, secFetchSite: null, appOrigin: APP_ORIGIN }),
      false,
    );
  });

  it('rejects a request with neither header', () => {
    assert.equal(
      isSameOriginRequest({ origin: null, secFetchSite: null, appOrigin: APP_ORIGIN }),
      false,
    );
  });

  it('lets a matching Origin win over a cross-site Sec-Fetch-Site', () => {
    assert.equal(
      isSameOriginRequest({
        origin: APP_ORIGIN,
        secFetchSite: 'cross-site',
        appOrigin: APP_ORIGIN,
      }),
      true,
    );
  });
});

describe('exchangeCodeForToken', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('posts form-encoded fields first and returns the access token', async () => {
    const calls = stubFetch([() => jsonResponse({ access_token: 'tok' }, STATUS_OK)]);

    const token = await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });

    assert.equal(token, 'tok');
    assert.equal(calls.length, 1);
    assert.equal(readHeader(calls[FIRST_CALL].init, 'content-type'), FORM_CONTENT_TYPE);
    assert.equal(readHeader(calls[FIRST_CALL].init, 'accept'), JSON_CONTENT_TYPE);
    const body = new URLSearchParams(String(calls[FIRST_CALL].init.body));
    assert.equal(body.get('client_id'), TEST_CLIENT_ID);
    assert.equal(body.get('client_secret'), TEST_CLIENT_SECRET);
    assert.equal(body.get('redirect_uri'), EXPECTED_REDIRECT_URI);
    assert.equal(body.get('grant_type'), 'authorization_code');
    assert.equal(body.get('code'), 'abc');
    assert.equal(body.get('code_verifier'), 'ver');
  });

  it('retries once with a JSON body after a 400 that could not read the form', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    const calls = stubFetch([
      () => jsonResponse(MISSING_PARAMETER_BODY, STATUS_BAD_REQUEST),
      () => jsonResponse({ access_token: 'tok' }, STATUS_OK),
    ]);

    const token = await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });
    errorLog.mock.restore();

    assert.equal(token, 'tok');
    assert.equal(calls.length, 2);
    assert.equal(readHeader(calls[SECOND_CALL].init, 'content-type'), JSON_CONTENT_TYPE);
    const body: unknown = JSON.parse(String(calls[SECOND_CALL].init.body));
    assert.deepEqual(body, {
      client_id: TEST_CLIENT_ID,
      client_secret: TEST_CLIENT_SECRET,
      redirect_uri: EXPECTED_REDIRECT_URI,
      grant_type: 'authorization_code',
      code: 'abc',
      code_verifier: 'ver',
    });
  });

  it('retries once with a JSON body after a 415', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    const calls = stubFetch([
      () => jsonResponse({}, STATUS_UNSUPPORTED_MEDIA_TYPE),
      () => jsonResponse({ access_token: 'tok' }, STATUS_OK),
    ]);

    const token = await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });
    errorLog.mock.restore();

    assert.equal(token, 'tok');
    assert.equal(calls.length, 2);
    assert.equal(readHeader(calls[SECOND_CALL].init, 'content-type'), JSON_CONTENT_TYPE);
  });

  it('logs the first failure status and error before retrying', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    stubFetch([
      () => jsonResponse(MISSING_PARAMETER_BODY, STATUS_BAD_REQUEST),
      () => jsonResponse({ access_token: 'tok' }, STATUS_OK),
    ]);

    await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });

    assert.equal(errorLog.mock.callCount(), 1);
    const logged = serializeLoggedArguments(errorLog.mock.calls[FIRST_CALL].arguments);
    assert.ok(logged.includes(String(STATUS_BAD_REQUEST)));
    assert.ok(logged.includes('invalid_request'));
    assertNoSecretsLogged(logged);
    errorLog.mock.restore();
  });

  it('does not retry a 400 that rejects the code', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    const calls = stubFetch([() => jsonResponse({ error: 'invalid_grant' }, STATUS_BAD_REQUEST)]);

    const token = await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });

    assert.equal(token, null);
    assert.equal(calls.length, 1);
    assert.equal(errorLog.mock.callCount(), 1);
    const logged = serializeLoggedArguments(errorLog.mock.calls[FIRST_CALL].arguments);
    assert.ok(logged.includes('invalid_grant'));
    errorLog.mock.restore();
  });

  it('returns null when the response has no access_token', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    stubFetch([() => jsonResponse({ token_type: 'bearer' }, STATUS_OK)]);
    assert.equal(await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' }), null);
    errorLog.mock.restore();
  });

  it('returns null on a 500 without retrying', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    const calls = stubFetch([() => jsonResponse({}, STATUS_SERVER_ERROR)]);
    assert.equal(await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' }), null);
    assert.equal(calls.length, 1);
    errorLog.mock.restore();
  });

  it('logs the status and PH error field, nothing sensitive, on a 500', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    stubFetch([
      () =>
        jsonResponse(
          { error: 'invalid_grant', error_description: 'code abc verifier ver tok' },
          STATUS_SERVER_ERROR,
        ),
    ]);

    const token = await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });

    assert.equal(token, null);
    assert.equal(errorLog.mock.callCount(), 1);
    const logged = serializeLoggedArguments(errorLog.mock.calls[FIRST_CALL].arguments);
    assert.ok(logged.includes(String(STATUS_SERVER_ERROR)));
    assert.ok(logged.includes('invalid_grant'));
    assertNoSecretsLogged(logged);
    errorLog.mock.restore();
  });

  it('logs when a 200 response has no access_token', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    stubFetch([() => jsonResponse({ token_type: 'bearer', note: 'abc ver sec tok' }, STATUS_OK)]);

    const token = await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });

    assert.equal(token, null);
    assert.equal(errorLog.mock.callCount(), 1);
    const logged = serializeLoggedArguments(errorLog.mock.calls[FIRST_CALL].arguments);
    assert.ok(logged.includes(String(STATUS_OK)));
    assertNoSecretsLogged(logged);
    errorLog.mock.restore();
  });

  it('does not log when the exchange succeeds', async () => {
    const errorLog = mock.method(console, 'error', () => undefined);
    stubFetch([() => jsonResponse({ access_token: 'tok' }, STATUS_OK)]);

    await exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' });

    assert.equal(errorLog.mock.callCount(), 0);
    errorLog.mock.restore();
  });

  it('rejects when fetch rejects', async () => {
    stubFetch([
      () => {
        throw new Error('network down');
      },
    ]);
    await assert.rejects(exchangeCodeForToken({ code: 'abc', codeVerifier: 'ver' }), {
      message: 'network down',
    });
  });
});
