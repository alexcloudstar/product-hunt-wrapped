import { test } from 'node:test';
import assert from 'node:assert/strict';

import { LEGACY_CLASS_PATTERNS, findLegacyClasses } from './legacy-classes';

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

test('returns arbitrary opacity suffixes whole', () => {
  assert.deepEqual(
    findLegacyClasses("className='bg-white/[0.05] border-white/[.1] bg-black/[0.5]'"),
    ['bg-white/[0.05]', 'border-white/[.1]', 'bg-black/[0.5]'],
  );
});

test('exported patterns carry no global flag so test() is stateless', () => {
  for (const pattern of LEGACY_CLASS_PATTERNS) {
    assert.equal(pattern.global, false, String(pattern));
  }
  const [backgroundBlackPattern] = LEGACY_CLASS_PATTERNS;
  assert.equal(backgroundBlackPattern.test('bg-black'), true);
  assert.equal(backgroundBlackPattern.test('bg-black'), true);
});
