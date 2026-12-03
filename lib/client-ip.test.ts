import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  getClientIp,
  getRateLimitKey,
  hashClientKey,
  UNKNOWN_CLIENT_IP,
} from './client-ip';

const SECRET = new Uint8Array(32).fill(7);
const OTHER_SECRET = new Uint8Array(32).fill(9);
const SHA256_HEX_LENGTH = 64;

function headersOf(values: Record<string, string>): Headers {
  return new Headers(values);
}

describe('getClientIp', () => {
  it('uses the first x-forwarded-for entry', () => {
    const headers = headersOf({ 'x-forwarded-for': ' 203.0.113.7 , 10.0.0.1, 10.0.0.2' });
    assert.equal(getClientIp(headers), '203.0.113.7');
  });

  it('falls back to x-real-ip when x-forwarded-for is missing', () => {
    const headers = headersOf({ 'x-real-ip': '198.51.100.4' });
    assert.equal(getClientIp(headers), '198.51.100.4');
  });

  it('falls back to x-real-ip when x-forwarded-for is blank', () => {
    const headers = headersOf({ 'x-forwarded-for': ' , ', 'x-real-ip': '198.51.100.4' });
    assert.equal(getClientIp(headers), '198.51.100.4');
  });

  it('returns the unknown marker when no header is present', () => {
    assert.equal(getClientIp(headersOf({})), UNKNOWN_CLIENT_IP);
  });
});

describe('getRateLimitKey', () => {
  it('keeps an IPv4 address as is', () => {
    assert.equal(getRateLimitKey('203.0.113.7'), '203.0.113.7');
  });

  it('unwraps an IPv4 mapped IPv6 address', () => {
    assert.equal(getRateLimitKey('::FFFF:203.0.113.7'), '203.0.113.7');
  });

  it('groups IPv6 addresses by their /64 prefix', () => {
    const first = getRateLimitKey('2001:db8:abcd:12:1111:2222:3333:4444');
    const second = getRateLimitKey('2001:0DB8:abcd:0012::9');
    assert.equal(first, '2001:db8:abcd:12::/64');
    assert.equal(second, first);
  });

  it('expands compressed IPv6 prefixes', () => {
    assert.equal(getRateLimitKey('2001:db8::1'), '2001:db8:0:0::/64');
  });

  it('ignores an IPv6 zone id', () => {
    assert.equal(getRateLimitKey('fe80::1%eth0'), 'fe80:0:0:0::/64');
  });

  it('lowercases values that are not IP addresses', () => {
    assert.equal(getRateLimitKey('Unknown'), 'unknown');
  });
});

describe('hashClientKey', () => {
  it('returns a hex SHA-256 digest that does not contain the input', () => {
    const hash = hashClientKey('203.0.113.7', SECRET);
    assert.equal(hash.length, SHA256_HEX_LENGTH);
    assert.match(hash, /^[0-9a-f]+$/);
    assert.ok(!hash.includes('203'));
  });

  it('is stable for the same input and secret', () => {
    assert.equal(hashClientKey('203.0.113.7', SECRET), hashClientKey('203.0.113.7', SECRET));
  });

  it('changes with the secret', () => {
    assert.notEqual(
      hashClientKey('203.0.113.7', SECRET),
      hashClientKey('203.0.113.7', OTHER_SECRET),
    );
  });

  it('changes with the input', () => {
    assert.notEqual(hashClientKey('203.0.113.7', SECRET), hashClientKey('203.0.113.8', SECRET));
  });
});
