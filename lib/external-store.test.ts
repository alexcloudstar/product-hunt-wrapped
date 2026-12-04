import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createMediaQueryStore, subscribeToNothing } from './external-store';

const QUERY = '(prefers-reduced-motion: reduce)';

type TListener = () => void;

const createFakeMediaQuery = (matches: boolean) => {
  const listeners = new Set<TListener>();
  const mediaQuery = {
    matches,
    addEventListener: (_type: string, listener: TListener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: TListener) => listeners.delete(listener),
  };
  return { mediaQuery, listeners };
};

describe('subscribeToNothing', () => {
  it('returns an unsubscribe that does nothing', () => {
    const unsubscribe = subscribeToNothing();
    assert.equal(typeof unsubscribe, 'function');
    assert.equal(unsubscribe(), undefined);
  });
});

describe('createMediaQueryStore', () => {
  it('reads the current match on the client and false on the server', () => {
    const { mediaQuery } = createFakeMediaQuery(true);
    const store = createMediaQueryStore(QUERY, () => mediaQuery);

    assert.equal(store.getSnapshot(), true);
    assert.equal(store.getServerSnapshot(), false);
  });

  it('queries the given media string', () => {
    const queries: string[] = [];
    const { mediaQuery } = createFakeMediaQuery(false);
    const store = createMediaQueryStore(QUERY, query => {
      queries.push(query);
      return mediaQuery;
    });

    store.getSnapshot();
    assert.deepEqual(queries, [QUERY]);
  });

  it('adds a change listener on subscribe and removes it on unsubscribe', () => {
    const { mediaQuery, listeners } = createFakeMediaQuery(false);
    const store = createMediaQueryStore(QUERY, () => mediaQuery);
    const onChange = () => undefined;

    const unsubscribe = store.subscribe(onChange);
    assert.equal(listeners.has(onChange), true);

    unsubscribe();
    assert.equal(listeners.has(onChange), false);
  });
});
