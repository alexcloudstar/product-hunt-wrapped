import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { WRAP_YEAR } from '@/lib/year';
import { EM_DASH } from '@/test-support/test-helpers';

import * as roadmapCopy from './roadmap-copy';
import { getUpvoteLabel, ROADMAP_FOOTER_CREDIT } from './roadmap-copy';

describe('roadmap copy', () => {
  it('names the idea in the upvote button label', () => {
    assert.equal(getUpvoteLabel('Dark mode'), 'Upvote Dark mode');
  });

  it('credits the current wrap year in the footer', () => {
    assert.equal(ROADMAP_FOOTER_CREDIT, `Product_Hunt_Wrapped_${WRAP_YEAR}`);
  });

  it('avoids em dashes', () => {
    const values: unknown[] = Object.values(roadmapCopy);
    const strings = values.filter((value): value is string => typeof value === 'string');
    assert.ok(strings.length > 0);
    for (const value of strings) {
      assert.ok(!value.includes(EM_DASH), value);
    }
  });
});
