import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  MAX_AVATAR_BYTES,
  isAllowedAvatarUrl,
  isDeclaredAvatarSizeAllowed,
  loadAvatarDataUrl,
  readAvatarBytes,
} from './og-avatar';

describe('isAllowedAvatarUrl', () => {
  it('accepts https urls on the Product Hunt image hosts', () => {
    assert.equal(isAllowedAvatarUrl('https://ph-avatars.imgix.net/123/original.png'), true);
    assert.equal(isAllowedAvatarUrl('https://ph-files.imgix.net/abc.jpeg?auto=format'), true);
  });

  it('rejects any other host', () => {
    assert.equal(isAllowedAvatarUrl('https://example.com/avatar.png'), false);
    assert.equal(isAllowedAvatarUrl('https://ph-avatars.imgix.net.evil.com/a.png'), false);
    assert.equal(isAllowedAvatarUrl('https://169.254.169.254/latest/meta-data'), false);
  });

  it('rejects plain http', () => {
    assert.equal(isAllowedAvatarUrl('http://ph-avatars.imgix.net/123/original.png'), false);
  });

  it('rejects malformed and missing urls', () => {
    assert.equal(isAllowedAvatarUrl('not a url'), false);
    assert.equal(isAllowedAvatarUrl(''), false);
    assert.equal(isAllowedAvatarUrl(null), false);
  });
});

describe('isDeclaredAvatarSizeAllowed', () => {
  it('allows a missing or in-limit content-length', () => {
    assert.equal(isDeclaredAvatarSizeAllowed(null), true);
    assert.equal(isDeclaredAvatarSizeAllowed(String(MAX_AVATAR_BYTES)), true);
  });

  it('rejects a content-length over the limit', () => {
    assert.equal(isDeclaredAvatarSizeAllowed(String(MAX_AVATAR_BYTES + 1)), false);
  });
});

describe('readAvatarBytes', () => {
  it('returns the bytes when the body fits the limit', async () => {
    const bytes = await readAvatarBytes(new Response(new Uint8Array([1, 2, 3])), 3);
    assert.deepEqual(bytes, new Uint8Array([1, 2, 3]));
  });

  it('returns null once the body goes past the limit', async () => {
    assert.equal(await readAvatarBytes(new Response(new Uint8Array([1, 2, 3, 4])), 3), null);
  });

  it('returns null when there is no body', async () => {
    assert.equal(await readAvatarBytes(new Response(null), 3), null);
  });
});

describe('loadAvatarDataUrl', () => {
  const AVATAR_URL = 'https://ph-avatars.imgix.net/123/original.png';

  it('skips the fetch for a url outside the allowed hosts', async (t) => {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(null));
    assert.equal(await loadAvatarDataUrl('https://example.com/avatar.png'), null);
    assert.equal(fetchMock.mock.callCount(), 0);
  });

  it('returns a data url for a supported image', async (t) => {
    t.mock.method(
      globalThis,
      'fetch',
      async () =>
        new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } }),
    );
    assert.equal(await loadAvatarDataUrl(AVATAR_URL), 'data:image/png;base64,AQID');
  });

  it('returns null for an unsupported image type', async (t) => {
    t.mock.method(
      globalThis,
      'fetch',
      async () =>
        new Response(new Uint8Array([1]), { headers: { 'content-type': 'image/svg+xml' } }),
    );
    assert.equal(await loadAvatarDataUrl(AVATAR_URL), null);
  });
});
