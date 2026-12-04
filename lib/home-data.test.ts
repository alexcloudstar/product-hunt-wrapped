import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { loadHomeData } from './home-data';
import type { TMarqueeMakers } from './marquee';
import type { TAuthErrorCode } from './oauth';

const TOP_MAKERS: TMarqueeMakers = { year: 2026, usernames: ['rrhoover'] };
const SESSION_TOKEN = 'token';
const KNOWN_AUTH_ERRORS: unknown[] = ['denied', 'expired', 'failed'];

const isAuthErrorCode = (value: unknown): value is TAuthErrorCode =>
  KNOWN_AUTH_ERRORS.includes(value);

const trackCalls = () => {
  const calls: string[] = [];
  return {
    calls,
    readSessionToken: (token: string | null) => async () => {
      calls.push('session');
      return token;
    },
    loadTopMakers: async () => {
      calls.push('marquee');
      return TOP_MAKERS;
    },
  };
};

describe('loadHomeData', () => {
  it('skips the marquee for signed-in visitors', async () => {
    const tracker = trackCalls();
    const data = await loadHomeData({
      authErrorParam: Promise.resolve('denied'),
      readSessionToken: tracker.readSessionToken(SESSION_TOKEN),
      loadTopMakers: tracker.loadTopMakers,
      isAuthErrorCode,
    });

    assert.deepEqual(data, { hasSession: true, authError: null, topMakers: null });
    assert.deepEqual(tracker.calls, ['session']);
  });

  it('loads the marquee and keeps a known auth error for signed-out visitors', async () => {
    const tracker = trackCalls();
    const data = await loadHomeData({
      authErrorParam: Promise.resolve('expired'),
      readSessionToken: tracker.readSessionToken(null),
      loadTopMakers: tracker.loadTopMakers,
      isAuthErrorCode,
    });

    assert.deepEqual(data, {
      hasSession: false,
      authError: 'expired',
      topMakers: TOP_MAKERS,
    });
    assert.deepEqual(tracker.calls, ['session', 'marquee']);
  });

  it('drops an unknown auth error code', async () => {
    const tracker = trackCalls();
    const data = await loadHomeData({
      authErrorParam: Promise.resolve(['denied', 'expired']),
      readSessionToken: tracker.readSessionToken(null),
      loadTopMakers: tracker.loadTopMakers,
      isAuthErrorCode,
    });

    assert.equal(data.authError, null);
  });

  it('reads the session without waiting for the search params', async () => {
    const tracker = trackCalls();
    let resolveParams: (value: undefined) => void = () => undefined;
    const pendingParams = new Promise<undefined>(resolve => {
      resolveParams = resolve;
    });

    const pending = loadHomeData({
      authErrorParam: pendingParams,
      readSessionToken: tracker.readSessionToken(SESSION_TOKEN),
      loadTopMakers: tracker.loadTopMakers,
      isAuthErrorCode,
    });

    assert.deepEqual(tracker.calls, ['session']);
    resolveParams(undefined);
    await pending;
  });
});
