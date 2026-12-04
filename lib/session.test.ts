import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { afterEach, beforeEach, describe, it } from 'node:test';

import {
  SESSION_MAX_AGE_SECONDS,
  buildCookieOptions,
  decryptPayload,
  encryptPayload,
  isMatchingState,
} from './session';

const TEST_CLIENT_ID = 'cid';
const TEST_CLIENT_SECRET = 'sec';
const TEST_APP_URL = 'http://localhost:3000/';
const SESSION_KEY_BYTES = 32;
const VALID_MAX_AGE_SECONDS = 60;
const EXPIRED_MAX_AGE_SECONDS = -1;
const TAMPERED_SUFFIX = 'AAAA';
const TAMPERED_SUFFIX_LENGTH = TAMPERED_SUFFIX.length;
const TEST_ACCESS_TOKEN = 'abc';
const TEST_PAYLOAD = { accessToken: TEST_ACCESS_TOKEN };

const originalEnv = { ...process.env };

function createSessionSecret(): string {
  return randomBytes(SESSION_KEY_BYTES).toString('base64');
}

describe('encryptPayload and decryptPayload', () => {
  beforeEach(() => {
    process.env.PH_CLIENT_ID = TEST_CLIENT_ID;
    process.env.PH_CLIENT_SECRET = TEST_CLIENT_SECRET;
    process.env.APP_URL = TEST_APP_URL;
    process.env.SESSION_SECRET = createSessionSecret();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('round trips a payload', async () => {
    const token = await encryptPayload(TEST_PAYLOAD, VALID_MAX_AGE_SECONDS);
    const payload = await decryptPayload(token);
    assert.equal(payload?.accessToken, TEST_ACCESS_TOKEN);
  });

  it('returns null for an undefined value', async () => {
    assert.equal(await decryptPayload(undefined), null);
  });

  it('returns null for a malformed token', async () => {
    assert.equal(await decryptPayload('garbage'), null);
  });

  it('returns null for a tampered token', async () => {
    const token = await encryptPayload(TEST_PAYLOAD, VALID_MAX_AGE_SECONDS);
    const tampered = token.slice(0, -TAMPERED_SUFFIX_LENGTH) + TAMPERED_SUFFIX;
    assert.notEqual(tampered, token);
    assert.equal(await decryptPayload(tampered), null);
  });

  it('returns null for an expired token', async () => {
    const token = await encryptPayload(TEST_PAYLOAD, EXPIRED_MAX_AGE_SECONDS);
    assert.equal(await decryptPayload(token), null);
  });

  it('returns null for a token encrypted under a different SESSION_SECRET', async () => {
    const token = await encryptPayload(TEST_PAYLOAD, VALID_MAX_AGE_SECONDS);
    process.env.SESSION_SECRET = createSessionSecret();
    assert.equal(await decryptPayload(token), null);
  });

  it('rethrows errors that are not JOSE errors', async () => {
    delete process.env.SESSION_SECRET;
    await assert.rejects(decryptPayload('x'), {
      message: 'Missing env var: SESSION_SECRET',
    });
  });
});

describe('isMatchingState', () => {
  const STORED_STATE = 'abc';
  const OTHER_STATE = 'xyz';
  const STORED = { state: STORED_STATE, codeVerifier: 'ver' };

  it('returns true when the received state equals the stored state', () => {
    assert.equal(isMatchingState(STORED, STORED_STATE), true);
  });

  it('returns false when the received state differs', () => {
    assert.equal(isMatchingState(STORED, OTHER_STATE), false);
  });

  it('returns false when nothing is stored', () => {
    assert.equal(isMatchingState(null, STORED_STATE), false);
  });

  it('returns false when no state was received', () => {
    assert.equal(isMatchingState(STORED, null), false);
  });

  it('returns false when both are missing', () => {
    assert.equal(isMatchingState(null, null), false);
  });
});

describe('session lifetime and cookie flags', () => {
  const SEVEN_DAYS_IN_SECONDS = 604_800;
  const SESSION_PATH = '/';

  beforeEach(() => {
    process.env.PH_CLIENT_ID = TEST_CLIENT_ID;
    process.env.PH_CLIENT_SECRET = TEST_CLIENT_SECRET;
    process.env.APP_URL = TEST_APP_URL;
    process.env.SESSION_SECRET = createSessionSecret();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('keeps a session for seven days', () => {
    assert.equal(SESSION_MAX_AGE_SECONDS, SEVEN_DAYS_IN_SECONDS);
  });

  it('expires the encrypted session payload after seven days', async () => {
    const token = await encryptPayload(TEST_PAYLOAD, SESSION_MAX_AGE_SECONDS);
    const payload = await decryptPayload(token);
    assert.equal(Number(payload?.exp) - Number(payload?.iat), SEVEN_DAYS_IN_SECONDS);
  });

  it('builds an httpOnly, lax, site-wide session cookie', () => {
    Object.assign(process.env, { NODE_ENV: 'development' });
    assert.deepEqual(buildCookieOptions(SESSION_PATH, SESSION_MAX_AGE_SECONDS), {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: SESSION_PATH,
      maxAge: SEVEN_DAYS_IN_SECONDS,
    });
  });

  it('marks the cookie secure in production', () => {
    Object.assign(process.env, { NODE_ENV: 'production' });
    assert.equal(buildCookieOptions(SESSION_PATH, SESSION_MAX_AGE_SECONDS).secure, true);
  });
});
