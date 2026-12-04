import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { clearTimers, type TTimer } from './timers';

const DELAY_MS = 5;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('clearTimers', () => {
  it('cancels every pending timer and empties the list', async () => {
    let fired = 0;
    const timers: TTimer[] = [
      setTimeout(() => fired++, DELAY_MS),
      setTimeout(() => fired++, DELAY_MS),
    ];

    clearTimers(timers);
    await wait(DELAY_MS * 2);

    assert.equal(fired, 0);
    assert.deepEqual(timers, []);
  });
});
