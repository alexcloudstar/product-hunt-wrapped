import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SHARE_NETWORKS, getIntentUrl } from './share-intents';

const TEXT = "I'm The Blitzscaler on Product Hunt Wrapped 2026. Global rank: #42 of 1,300 makers.";
const LINK = 'https://product-hunt-wrapped.vercel.app/@alex';
const payload = { text: TEXT, url: LINK };

describe('getIntentUrl', () => {
  it('builds the X post intent with text and url', () => {
    const intent = new URL(getIntentUrl('x', payload));
    assert.equal(intent.origin + intent.pathname, 'https://x.com/intent/post');
    assert.equal(intent.searchParams.get('text'), TEXT);
    assert.equal(intent.searchParams.get('url'), LINK);
  });

  it('builds the Threads post intent with text and url', () => {
    const intent = new URL(getIntentUrl('threads', payload));
    assert.equal(intent.origin + intent.pathname, 'https://www.threads.com/intent/post');
    assert.equal(intent.searchParams.get('text'), TEXT);
    assert.equal(intent.searchParams.get('url'), LINK);
  });

  it('builds the LinkedIn share with only the url', () => {
    const intent = new URL(getIntentUrl('linkedin', payload));
    assert.equal(
      intent.origin + intent.pathname,
      'https://www.linkedin.com/sharing/share-offsite/',
    );
    assert.equal(intent.searchParams.get('url'), LINK);
    assert.equal(intent.searchParams.has('text'), false);
  });

  it('encodes spaces as %20, not +', () => {
    const intent = getIntentUrl('x', { text: 'Product Hunt Wrapped', url: LINK });
    assert.equal(intent.includes('text=Product%20Hunt%20Wrapped'), true);
    assert.equal(intent.includes('+'), false);
  });

  it('encodes characters that would break the query', () => {
    const intent = getIntentUrl('x', { text: 'a&b=c #1', url: LINK });
    assert.equal(new URL(intent).searchParams.get('text'), 'a&b=c #1');
    assert.equal(intent.includes('#1'), false);
  });
});

describe('SHARE_NETWORKS', () => {
  it('lists X, LinkedIn and Threads in display order', () => {
    assert.deepEqual(
      SHARE_NETWORKS.map(network => network.label),
      ['X', 'LinkedIn', 'Threads'],
    );
  });
});
