import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getStatSize } from './stat-size';

describe('getStatSize', () => {
  it('returns regular for zero', () => {
    assert.equal(getStatSize(0), 'regular');
  });

  it('returns regular for five digits', () => {
    assert.equal(getStatSize(99999), 'regular');
  });

  it('returns long for six digits', () => {
    assert.equal(getStatSize(100000), 'long');
  });

  it('returns long for seven digits', () => {
    assert.equal(getStatSize(1234567), 'long');
  });
});
