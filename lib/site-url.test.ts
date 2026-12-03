import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DEFAULT_SITE_URL, getSiteUrl, toAbsoluteUrl, toDisplayUrl } from './site-url';

const CUSTOM_SITE_URL = 'https://wrapped.example.com';

describe('getSiteUrl', () => {
  it('uses a valid configured URL', () => {
    assert.equal(getSiteUrl(CUSTOM_SITE_URL).href, `${CUSTOM_SITE_URL}/`);
  });

  it('falls back to the default when unset', () => {
    assert.equal(getSiteUrl(undefined).href, `${DEFAULT_SITE_URL}/`);
  });

  it('falls back to the default when empty', () => {
    assert.equal(getSiteUrl('').href, `${DEFAULT_SITE_URL}/`);
  });

  it('falls back to the default when not a URL', () => {
    assert.equal(getSiteUrl('not a url').href, `${DEFAULT_SITE_URL}/`);
  });
});

describe('toAbsoluteUrl', () => {
  it('joins a path onto the site URL', () => {
    assert.equal(
      toAbsoluteUrl('/@alex', new URL(CUSTOM_SITE_URL)),
      'https://wrapped.example.com/@alex'
    );
  });

  it('gives the site root for the root path', () => {
    assert.equal(toAbsoluteUrl('/', new URL(CUSTOM_SITE_URL)), 'https://wrapped.example.com/');
  });
});

describe('toDisplayUrl', () => {
  it('drops the protocol', () => {
    assert.equal(toDisplayUrl('https://wrapped.example.com/@alex'), 'wrapped.example.com/@alex');
  });

  it('drops the trailing slash of the root', () => {
    assert.equal(toDisplayUrl('https://wrapped.example.com/'), 'wrapped.example.com');
  });
});
