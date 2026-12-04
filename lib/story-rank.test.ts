import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BEST_DAILY_RANK_LABEL,
  GLOBAL_YEARLY_RANK_LABEL,
  NO_RANK_LABEL,
  getRankHeadline,
} from './story-rank';

describe('getRankHeadline', () => {
  it('leads with the daily rank and keeps the yearly rank as a secondary badge', () => {
    assert.deepEqual(getRankHeadline({ dailyRank: 3, yearlyRank: 120 }), {
      rank: '#3',
      label: BEST_DAILY_RANK_LABEL,
      secondaryRank: '#120',
    });
  });

  it('falls back to the yearly rank when there is no daily rank', () => {
    assert.deepEqual(getRankHeadline({ dailyRank: null, yearlyRank: 42 }), {
      rank: '#42',
      label: GLOBAL_YEARLY_RANK_LABEL,
      secondaryRank: null,
    });
  });

  it('has no secondary badge when only the daily rank exists', () => {
    assert.equal(getRankHeadline({ dailyRank: 1, yearlyRank: null }).secondaryRank, null);
  });

  it('shows the empty label when there is no launch to rank', () => {
    assert.deepEqual(getRankHeadline(null), {
      rank: NO_RANK_LABEL,
      label: GLOBAL_YEARLY_RANK_LABEL,
      secondaryRank: null,
    });
  });
});
