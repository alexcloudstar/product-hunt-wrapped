import assert from 'node:assert/strict';
import { after, before, describe, it, mock } from 'node:test';

import { DEFAULT_SITE_URL, getSiteUrl, toAbsoluteUrl, toDisplayUrl } from './site-url';

const CUSTOM_SITE_URL = 'https://wrapped.example.com';
const RELATIVE_SITE_PATH = '/@alex';
const INVALID_SITE_URL = 'not a url';
const FIRST_CALL = 0;
const MODERN_URL_METHODS = ['parse', 'canParse'];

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

  it('falls back to the default for a relative path', () => {
    assert.equal(getSiteUrl(RELATIVE_SITE_PATH).href, `${DEFAULT_SITE_URL}/`);
  });

  it('logs the invalid configured value when it falls back', () => {
    const errorLog = mock.method(console, 'error', () => undefined);

    getSiteUrl(INVALID_SITE_URL);

    assert.equal(errorLog.mock.callCount(), 1);
    const loggedArguments: unknown[] = errorLog.mock.calls[FIRST_CALL].arguments;
    assert.ok(loggedArguments.includes(INVALID_SITE_URL));
    errorLog.mock.restore();
  });

  it('does not log when the configured value is empty or unset', () => {
    const errorLog = mock.method(console, 'error', () => undefined);

    getSiteUrl('');
    getSiteUrl(undefined);

    assert.equal(errorLog.mock.callCount(), 0);
    errorLog.mock.restore();
  });

  describe('where URL.parse and URL.canParse are missing (iOS 16)', () => {
    const originals = MODERN_URL_METHODS.map(method => ({
      method,
      descriptor: Object.getOwnPropertyDescriptor(URL, method),
    }));

    before(() => {
      MODERN_URL_METHODS.forEach(method => Reflect.deleteProperty(URL, method));
    });

    after(() => {
      originals.forEach(({ method, descriptor }) => {
        if (descriptor) Object.defineProperty(URL, method, descriptor);
      });
    });

    it('uses a valid configured URL', () => {
      assert.equal(getSiteUrl(CUSTOM_SITE_URL).href, `${CUSTOM_SITE_URL}/`);
    });

    it('falls back to the default for an invalid configured value', () => {
      assert.equal(getSiteUrl('not a url').href, `${DEFAULT_SITE_URL}/`);
    });
  });
});

describe('toAbsoluteUrl', () => {
  it('joins a path onto the site URL', () => {
    assert.equal(
      toAbsoluteUrl('/@alex', new URL(CUSTOM_SITE_URL)),
      'https://wrapped.example.com/@alex',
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
