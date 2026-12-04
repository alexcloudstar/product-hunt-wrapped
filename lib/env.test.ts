import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { getEnv, getRoadmapHashKey } from './env';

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

describe('getRoadmapHashKey', () => {
  beforeEach(() => {
    delete process.env.PH_CLIENT_ID;
    delete process.env.PH_CLIENT_SECRET;
    delete process.env.APP_URL;
    delete process.env.SESSION_SECRET;
    delete process.env.ROADMAP_HASH_SECRET;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('uses ROADMAP_HASH_SECRET without needing the OAuth vars', () => {
    const secret = randomBytes(SESSION_KEY_BYTES);
    process.env.ROADMAP_HASH_SECRET = secret.toString('base64');
    assert.deepEqual(getRoadmapHashKey(), new Uint8Array(secret));
  });

  it('prefers ROADMAP_HASH_SECRET over SESSION_SECRET', () => {
    const roadmapSecret = randomBytes(SESSION_KEY_BYTES);
    process.env.ROADMAP_HASH_SECRET = roadmapSecret.toString('base64');
    process.env.SESSION_SECRET = randomBytes(SESSION_KEY_BYTES).toString('base64');
    assert.deepEqual(getRoadmapHashKey(), new Uint8Array(roadmapSecret));
  });

  it('falls back to SESSION_SECRET when ROADMAP_HASH_SECRET is unset', () => {
    const sessionSecret = randomBytes(SESSION_KEY_BYTES);
    process.env.SESSION_SECRET = sessionSecret.toString('base64');
    assert.deepEqual(getRoadmapHashKey(), new Uint8Array(sessionSecret));
  });

  it('throws when neither secret is set', () => {
    assert.throws(() => getRoadmapHashKey(), {
      message: 'Missing env var: ROADMAP_HASH_SECRET or SESSION_SECRET',
    });
  });

  it('throws when ROADMAP_HASH_SECRET does not decode to 32 bytes', () => {
    process.env.ROADMAP_HASH_SECRET = randomBytes(SHORT_SESSION_KEY_BYTES).toString('base64');
    assert.throws(() => getRoadmapHashKey(), {
      message: 'ROADMAP_HASH_SECRET must decode to 32 bytes',
    });
  });
});
