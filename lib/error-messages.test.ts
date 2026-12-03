import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ERROR_PAGE_MESSAGE,
  ERROR_PAGE_TITLE,
  ERROR_RETRY_LABEL,
} from './error-messages';

const EM_DASH_CODE_POINT = 0x2014;

test('error copy reads as one short instruction', () => {
  assert.equal(`${ERROR_PAGE_MESSAGE} ${ERROR_RETRY_LABEL}.`, 'Something broke on our side. Try again.');
});

test('error copy has no em dashes', () => {
  for (const text of [ERROR_PAGE_MESSAGE, ERROR_PAGE_TITLE, ERROR_RETRY_LABEL]) {
    assert.ok(!text.includes(String.fromCodePoint(EM_DASH_CODE_POINT)));
  }
});

test('error title is not empty', () => {
  assert.ok(ERROR_PAGE_TITLE.length > 0);
});
