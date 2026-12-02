import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { getEnv } from './env';

const TEST_CLIENT_ID = 'cid';
const TEST_CLIENT_SECRET = 'sec';
const TEST_APP_URL = 'http://localhost:3000/';
const EXPECTED_APP_ORIGIN = 'http://localhost:3000';
const SESSION_KEY_BYTES = 32;
const SHORT_SESSION_KEY_BYTES = 16;
const REQUIRED_VAR_NAMES = ['PH_CLIENT_ID', 'PH_CLIENT_SECRET', 'APP_URL', 'SESSION_SECRET'];

const originalEnv = { ...process.env };

function setValidEnv(): void {
  process.env.PH_CLIENT_ID = TEST_CLIENT_ID;
  process.env.PH_CLIENT_SECRET = TEST_CLIENT_SECRET;
  process.env.APP_URL = TEST_APP_URL;
  process.env.SESSION_SECRET = randomBytes(SESSION_KEY_BYTES).toString('base64');
}

describe('getEnv', () => {
  beforeEach(() => {
    setValidEnv();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('returns the credentials, the normalized origin, and a 32 byte session key', () => {
    const env = getEnv();
    assert.equal(env.phClientId, TEST_CLIENT_ID);
    assert.equal(env.phClientSecret, TEST_CLIENT_SECRET);
    assert.equal(env.appOrigin, EXPECTED_APP_ORIGIN);
    assert.equal(env.sessionKey.length, SESSION_KEY_BYTES);
  });

  for (const name of REQUIRED_VAR_NAMES) {
    it(`throws when ${name} is missing`, () => {
      delete process.env[name];
      assert.throws(() => getEnv(), { message: `Missing env var: ${name}` });
    });
  }

  it('throws when SESSION_SECRET does not decode to 32 bytes', () => {
    process.env.SESSION_SECRET = randomBytes(SHORT_SESSION_KEY_BYTES).toString('base64');
    assert.throws(() => getEnv(), {
      message: 'SESSION_SECRET must decode to 32 bytes',
    });
  });
});
