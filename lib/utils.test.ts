import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cn } from './utils';

test('cn keeps a theme font size next to a text colour', () => {
  assert.equal(cn('text-control', 'text-persona-ink'), 'text-control text-persona-ink');
  assert.equal(
    cn('text-label font-bold', 'text-persona-muted'),
    'text-label font-bold text-persona-muted',
  );
});

test('cn lets the muted text colour replace another text colour', () => {
  assert.equal(cn('text-persona-ink', 'text-persona-muted'), 'text-persona-muted');
  assert.equal(
    cn('text-persona-muted', 'hover:text-persona-ink'),
    'text-persona-muted hover:text-persona-ink',
  );
});

test('cn lets a theme font size override a standard one', () => {
  assert.equal(cn('text-xs', 'text-label'), 'text-label');
  assert.equal(cn('text-sm', 'lg:text-heading', 'lg:text-xs'), 'text-sm lg:text-xs');
});

test('cn dedupes theme leading, tracking, radius and shadow tokens', () => {
  assert.equal(cn('leading-none', 'leading-headline'), 'leading-headline');
  assert.equal(cn('tracking-widest', 'tracking-kicker'), 'tracking-kicker');
  assert.equal(cn('rounded-2xl', 'rounded-card'), 'rounded-card');
  assert.equal(cn('shadow-lg', 'shadow-card'), 'shadow-card');
});

test('cn dedupes theme spacing tokens and the xs breakpoint', () => {
  assert.equal(cn('mt-4', 'mt-slide-gap'), 'mt-slide-gap');
  assert.equal(cn('w-full', 'w-final-card'), 'w-final-card');
  assert.equal(cn('xs:gap-2', 'xs:gap-3'), 'xs:gap-3');
});
