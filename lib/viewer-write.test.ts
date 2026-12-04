import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { TGetUserDataError } from './ph-response';
import {
  endSessionOnError,
  resolveViewer,
  runViewerWrite,
  type TViewerResult,
} from './viewer-write';

const TOKEN = 'session-token';
const USERNAME = 'maker';
const WRITE_FAILURE = new Error('write failed');
const VIEWER: TViewerResult = { ok: true, username: USERNAME };
const UNAUTHENTICATED: TViewerResult = { ok: false, error: 'unauthenticated' };
const RATE_LIMITED: TViewerResult = { ok: false, error: 'rate_limited' };

type TRecorder = {
  calls: string[];
  record: (name: string) => void;
};

function createRecorder(): TRecorder {
  const calls: string[] = [];
  return { calls, record: name => calls.push(name) };
}

function buildSource(token: string | null, viewer: TViewerResult, recorder: TRecorder) {
  return {
    readToken: async () => token,
    fetchUsername: async (receivedToken: string) => {
      recorder.record(`fetch:${receivedToken}`);
      return viewer;
    },
    endSession: async () => {
      recorder.record('endSession');
    },
  };
}

function buildWriteSteps(viewer: TViewerResult, recorder: TRecorder, failure?: Error) {
  return {
    getViewer: async () => viewer,
    write: async (username: string) => {
      recorder.record(`write:${username}`);
      if (failure) {
        throw failure;
      }
    },
    onWritten: () => recorder.record('onWritten'),
    reportError: (error: unknown) => recorder.record(`report:${String(error)}`),
  };
}

describe('resolveViewer', () => {
  it('returns unauthenticated without a PH call when there is no session', async () => {
    const recorder = createRecorder();
    assert.deepEqual(await resolveViewer(buildSource(null, VIEWER, recorder)), UNAUTHENTICATED);
    assert.deepEqual(recorder.calls, []);
  });

  it('returns the viewer username for a live session', async () => {
    const recorder = createRecorder();
    assert.deepEqual(await resolveViewer(buildSource(TOKEN, VIEWER, recorder)), VIEWER);
    assert.deepEqual(recorder.calls, [`fetch:${TOKEN}`]);
  });

  it('ends the session when Product Hunt rejects the token', async () => {
    const recorder = createRecorder();
    const result = await resolveViewer(buildSource(TOKEN, UNAUTHENTICATED, recorder));
    assert.deepEqual(result, UNAUTHENTICATED);
    assert.deepEqual(recorder.calls, [`fetch:${TOKEN}`, 'endSession']);
  });

  it('keeps the session on other Product Hunt failures', async () => {
    const recorder = createRecorder();
    const result = await resolveViewer(buildSource(TOKEN, RATE_LIMITED, recorder));
    assert.deepEqual(result, RATE_LIMITED);
    assert.deepEqual(recorder.calls, [`fetch:${TOKEN}`]);
  });
});

describe('endSessionOnError', () => {
  const cases: Array<[TGetUserDataError, string[]]> = [
    ['unauthenticated', ['endSession']],
    ['rate_limited', []],
    ['ph_error', []],
  ];

  for (const [error, expected] of cases) {
    it(`handles ${error}`, async () => {
      const recorder = createRecorder();
      await endSessionOnError(error, async () => recorder.record('endSession'));
      assert.deepEqual(recorder.calls, expected);
    });
  }
});

describe('runViewerWrite', () => {
  it('writes for the viewer and runs onWritten once on success', async () => {
    const recorder = createRecorder();
    assert.deepEqual(await runViewerWrite(buildWriteSteps(VIEWER, recorder)), { ok: true });
    assert.deepEqual(recorder.calls, [`write:${USERNAME}`, 'onWritten']);
  });

  it('reports the error and skips onWritten when the write fails', async () => {
    const recorder = createRecorder();
    const result = await runViewerWrite(buildWriteSteps(VIEWER, recorder, WRITE_FAILURE));
    assert.deepEqual(result, { ok: false, error: 'db_error' });
    assert.deepEqual(recorder.calls, [`write:${USERNAME}`, `report:${String(WRITE_FAILURE)}`]);
  });

  it('returns the viewer failure without writing', async () => {
    const recorder = createRecorder();
    const result = await runViewerWrite(buildWriteSteps(UNAUTHENTICATED, recorder));
    assert.deepEqual(result, UNAUTHENTICATED);
    assert.deepEqual(recorder.calls, []);
  });
});
