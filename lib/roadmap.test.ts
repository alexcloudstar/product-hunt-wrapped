import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { EM_DASH } from '@/test-support/test-helpers';

import { getRoadmapIntro, ROADMAP_PATH } from './roadmap';
import { WRAP_YEAR } from './year';

describe('ROADMAP_PATH', () => {
  it('points at the roadmap page', () => {
    assert.equal(ROADMAP_PATH, '/roadmap');
  });
});

describe('getRoadmapIntro', () => {
  it('names the given year', () => {
    assert.equal(
      getRoadmapIntro(2031),
      '2031 is shipped. Submit your protocols below to shape the next build.',
    );
  });

  it('defaults to the wrap year', () => {
    assert.ok(getRoadmapIntro().startsWith(`${WRAP_YEAR} is shipped.`));
  });

  it('avoids em dashes', () => {
    assert.ok(!getRoadmapIntro().includes(EM_DASH));
  });
});
