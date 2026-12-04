import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getKeyDirection, type TStoryKeyInput } from './story-keys';

const press = (key: string, overrides: Partial<TStoryKeyInput> = {}): TStoryKeyInput => ({
  key,
  hasModifier: false,
  isOnControl: false,
  ...overrides,
});

describe('getKeyDirection', () => {
  it('moves forward on ArrowRight, Space and PageDown', () => {
    assert.equal(getKeyDirection(press('ArrowRight')), 'next');
    assert.equal(getKeyDirection(press(' ')), 'next');
    assert.equal(getKeyDirection(press('PageDown')), 'next');
  });

  it('moves back on ArrowLeft and PageUp', () => {
    assert.equal(getKeyDirection(press('ArrowLeft')), 'prev');
    assert.equal(getKeyDirection(press('PageUp')), 'prev');
  });

  it('ignores other keys', () => {
    assert.equal(getKeyDirection(press('Enter')), null);
    assert.equal(getKeyDirection(press('ArrowDown')), null);
    assert.equal(getKeyDirection(press('a')), null);
  });

  it('ignores keys pressed with a modifier', () => {
    assert.equal(getKeyDirection(press('ArrowRight', { hasModifier: true })), null);
  });

  it('leaves keys alone on buttons, links and fields', () => {
    assert.equal(getKeyDirection(press(' ', { isOnControl: true })), null);
    assert.equal(getKeyDirection(press('ArrowLeft', { isOnControl: true })), null);
  });
});
