import { test } from 'node:test';
import assert from 'node:assert/strict';

import { EM_DASH } from '@/test-support/test-helpers';

import { ERROR_PAGE_MESSAGE, ERROR_PAGE_TITLE, ERROR_RETRY_LABEL } from './error-messages';

test('error copy reads as one short instruction', () => {
  assert.equal(
    `${ERROR_PAGE_MESSAGE} ${ERROR_RETRY_LABEL}.`,
    'Something broke on our side. Try again.',
  );
});

test('error copy has no em dashes', () => {
  for (const text of [ERROR_PAGE_MESSAGE, ERROR_PAGE_TITLE, ERROR_RETRY_LABEL]) {
    assert.ok(!text.includes(EM_DASH));
  }
});
