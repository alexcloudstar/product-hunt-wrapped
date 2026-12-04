import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getClientIp, getRateLimitKey, hashClientKey, parseClientIp } from './client-ip';

const SECRET = new Uint8Array(32).fill(7);
const OTHER_SECRET = new Uint8Array(32).fill(9);
const SHA256_HEX_LENGTH = 64;

function headersOf(values: Record<string, string>): Headers {
  return new Headers(values);
}

describe('parseClientIp', () => {
  it('keeps a bare IPv4 address', () => {
    assert.equal(parseClientIp(' 203.0.113.7 '), '203.0.113.7');
  });

  it('strips a port from an IPv4 address', () => {
    assert.equal(parseClientIp('203.0.113.7:51234'), '203.0.113.7');
  });

  it('keeps a bare IPv6 address', () => {
    assert.equal(parseClientIp('2001:db8::1'), '2001:db8::1');
  });

  it('strips brackets and a port from an IPv6 address', () => {
    assert.equal(parseClientIp('[2001:db8::1]:443'), '2001:db8::1');
    assert.equal(parseClientIp('[2001:db8::1]'), '2001:db8::1');
  });

  it('uses only the first entry of a list', () => {
    assert.equal(parseClientIp('203.0.113.7, 10.0.0.1'), '203.0.113.7');
  });

  it('rejects values that are not IP addresses', () => {
    assert.equal(parseClientIp('unknown'), null);
    assert.equal(parseClientIp('203.0.113.7:abc'), null);
    assert.equal(parseClientIp('[2001:db8::1]junk'), null);
    assert.equal(parseClientIp(' , '), null);
    assert.equal(parseClientIp(''), null);
    assert.equal(parseClientIp(null), null);
  });
});

describe('getClientIp', () => {
  it('prefers x-vercel-forwarded-for over the other headers', () => {
    const headers = headersOf({
      'x-vercel-forwarded-for': '203.0.113.7',
      'x-real-ip': '198.51.100.4',
      'x-forwarded-for': '192.0.2.1',
    });
    assert.equal(getClientIp(headers), '203.0.113.7');
  });

  it('falls back to x-real-ip before x-forwarded-for', () => {
    const headers = headersOf({ 'x-real-ip': '198.51.100.4', 'x-forwarded-for': '192.0.2.1' });
    assert.equal(getClientIp(headers), '198.51.100.4');
  });

  it('falls back to x-forwarded-for when Vercel headers are missing', () => {
    const headers = headersOf({ 'x-forwarded-for': '::ffff:127.0.0.1' });
    assert.equal(getClientIp(headers), '::ffff:127.0.0.1');
  });

  it('skips a header whose value is not an IP address', () => {
    const headers = headersOf({ 'x-vercel-forwarded-for': 'garbage', 'x-real-ip': '198.51.100.4' });
    assert.equal(getClientIp(headers), '198.51.100.4');
  });

  it('returns null when no header holds a valid IP address', () => {
    assert.equal(getClientIp(headersOf({})), null);
    assert.equal(getClientIp(headersOf({ 'x-forwarded-for': 'unknown' })), null);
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

  it('gives the same key to an address with and without a port', () => {
    const withPort = parseClientIp('203.0.113.7:51234');
    const withoutPort = parseClientIp('203.0.113.7');
    assert.ok(withPort && withoutPort);
    assert.equal(getRateLimitKey(withPort), getRateLimitKey(withoutPort));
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
