import { test } from 'node:test';
import assert from 'node:assert/strict';

import { INITIAL_SHARE_MESSAGE, nextShareMessage } from './share-message';

test('starts with no message', () => {
  assert.equal(INITIAL_SHARE_MESSAGE.text, null);
});

test('gives a repeated identical message a new id so it re-announces', () => {
  const first = nextShareMessage(INITIAL_SHARE_MESSAGE, 'Link copied');
  const second = nextShareMessage(first, 'Link copied');
  assert.equal(second.text, first.text);
  assert.notEqual(second.id, first.id);
});

test('clearing keeps the id moving forward', () => {
  const shown = nextShareMessage(INITIAL_SHARE_MESSAGE, 'Link copied');
  const cleared = nextShareMessage(shown, null);
  assert.equal(cleared.text, null);
  assert.notEqual(cleared.id, shown.id);
});
