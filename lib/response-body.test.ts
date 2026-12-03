import { test } from 'node:test';
import assert from 'node:assert/strict';
import { releaseResponseBody } from './response-body';

const makeTrackedResponse = () => {
  const state = { isCancelled: false };
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      controller.enqueue(new Uint8Array([1, 2, 3]));
    },
    cancel() {
      state.isCancelled = true;
    },
  });
  return { response: new Response(body), state };
};

test('releaseResponseBody cancels an unread body', async () => {
  const { response, state } = makeTrackedResponse();
  await releaseResponseBody(response);
  assert.equal(state.isCancelled, true);
});

test('releaseResponseBody resolves for a response without a body', async () => {
  await assert.doesNotReject(releaseResponseBody(new Response(null)));
});

test('releaseResponseBody logs and resolves when the body cannot be cancelled', async (t) => {
  const logError = t.mock.method(console, 'error', () => {});
  const { response } = makeTrackedResponse();
  response.body?.getReader();

  await assert.doesNotReject(releaseResponseBody(response));
  assert.equal(logError.mock.callCount(), 1);
});
