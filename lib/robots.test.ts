import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getRobots } from './robots';

const SITE_URL = new URL('https://wrapped.example.com');

describe('getRobots', () => {
  it('allows every crawler and blocks the api', () => {
    assert.deepEqual(getRobots(SITE_URL).rules, {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    });
  });

  it('points at the absolute sitemap url', () => {
    assert.equal(getRobots(SITE_URL).sitemap, 'https://wrapped.example.com/sitemap.xml');
  });

  it('sets the host to the site origin', () => {
    assert.equal(getRobots(SITE_URL).host, 'https://wrapped.example.com');
  });
});
