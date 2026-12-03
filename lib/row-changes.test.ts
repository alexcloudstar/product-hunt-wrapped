import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hasChangedRows } from './row-changes';

const UNCHANGED = { rowCount: 0 };
const CHANGED_ONE = { rowCount: 1 };
const CHANGED_MANY = { rowCount: 3 };

test('hasChangedRows is false when no statement ran', () => {
  assert.equal(hasChangedRows([]), false);
});

test('hasChangedRows is false when every statement touched zero rows', () => {
  assert.equal(hasChangedRows([UNCHANGED, UNCHANGED, UNCHANGED]), false);
});

test('hasChangedRows is true when the upsert wrote rows', () => {
  assert.equal(hasChangedRows([CHANGED_MANY, UNCHANGED, UNCHANGED]), true);
});

test('hasChangedRows is true when only a delete removed rows', () => {
  assert.equal(hasChangedRows([UNCHANGED, CHANGED_ONE]), true);
});
