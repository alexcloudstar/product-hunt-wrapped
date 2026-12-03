import { test } from 'node:test';
import assert from 'node:assert/strict';

import { findLegacyClasses } from './legacy-classes';

test('finds dark-theme classes including alpha suffixes', () => {
  assert.deepEqual(findLegacyClasses("className='bg-black text-white/50'"), [
    'bg-black',
    'text-white/50',
  ]);
});

test('finds legacy classes behind a variant prefix', () => {
  assert.deepEqual(findLegacyClasses("className='hover:text-white'"), [
    'text-white',
  ]);
});

test('allows plain bg-white and persona classes', () => {
  assert.deepEqual(
    findLegacyClasses("className='bg-white text-persona-ink'"),
    [],
  );
});
