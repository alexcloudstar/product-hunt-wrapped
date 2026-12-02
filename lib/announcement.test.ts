import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ANNOUNCEMENT_LINKS, ANNOUNCEMENT_TEXT } from './announcement';

test('the announcement says the 2026 version is in progress', () => {
  assert.match(ANNOUNCEMENT_TEXT, /2026/);
});

test('GitHub points at the repo and X at the maker profile', () => {
  assert.deepEqual(
    ANNOUNCEMENT_LINKS.map(({ label, href }) => [label, href]),
    [
      ['GitHub', 'https://github.com/alexcloudstar/product-hunt-wrapped'],
      ['X', 'https://x.com/alexcloudstar'],
    ]
  );
});
