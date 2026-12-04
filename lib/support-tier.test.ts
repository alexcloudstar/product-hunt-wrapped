import { test } from 'node:test';
import assert from 'node:assert/strict';

import { getSupportTierLabel } from './support-tier';

test('each tier starts just above its threshold', () => {
  assert.equal(getSupportTierLabel(1001), 'Legendary Hunter');
  assert.equal(getSupportTierLabel(1000), 'Elite Supporter');
  assert.equal(getSupportTierLabel(501), 'Elite Supporter');
  assert.equal(getSupportTierLabel(500), 'Active Citizen');
  assert.equal(getSupportTierLabel(101), 'Active Citizen');
});

test('a light supporter gets the base tier', () => {
  assert.equal(getSupportTierLabel(100), 'Growing Peer');
  assert.equal(getSupportTierLabel(0), 'Growing Peer');
});
