import { createHmac } from 'node:crypto';
import { isIPv4, isIPv6 } from 'node:net';

export const UNKNOWN_CLIENT_IP = 'unknown';

const FORWARDED_FOR_HEADER = 'x-forwarded-for';
const REAL_IP_HEADER = 'x-real-ip';
const FORWARDED_FOR_SEPARATOR = ',';
const IPV4_MAPPED_PREFIX = '::ffff:';
const IPV6_ZONE_SEPARATOR = '%';
const IPV6_COMPRESSION = '::';
const IPV6_GROUP_SEPARATOR = ':';
const IPV6_GROUP_COUNT = 8;
const IPV6_PREFIX_GROUP_COUNT = 4;
const IPV6_PREFIX_SUFFIX = '::/64';
const EMBEDDED_IPV4_GROUP_COUNT = 2;
const HEX_RADIX = 16;
const ZERO_GROUP = '0';
const HASH_ALGORITHM = 'sha256';
const HASH_ENCODING = 'hex';
const HASH_CONTEXT = 'roadmap-client:v1:';

type HeaderReader = Pick<Headers, 'get'>;

function firstForwardedFor(value: string | null): string | null {
  const first = value?.split(FORWARDED_FOR_SEPARATOR)[0]?.trim();
  return first ? first : null;
}

export function getClientIp(headers: HeaderReader): string {
  const forwardedFor = firstForwardedFor(headers.get(FORWARDED_FOR_HEADER));
  if (forwardedFor) {
    return forwardedFor;
  }

  const realIp = headers.get(REAL_IP_HEADER)?.trim();
  return realIp ? realIp : UNKNOWN_CLIENT_IP;
}

function countGroups(parts: string[]): number {
  return parts.reduce(
    (total, part) => total + (isIPv4(part) ? EMBEDDED_IPV4_GROUP_COUNT : 1),
    0,
  );
}

function splitGroups(section: string): string[] {
  return section ? section.split(IPV6_GROUP_SEPARATOR) : [];
}

function expandIpv6(address: string): string[] {
  const [head, tail] = address.includes(IPV6_COMPRESSION)
    ? address.split(IPV6_COMPRESSION)
    : [address, ''];
  const headGroups = splitGroups(head);
  const tailGroups = splitGroups(tail);
  const missing = IPV6_GROUP_COUNT - countGroups(headGroups) - countGroups(tailGroups);
  const zeros = Array.from({ length: Math.max(missing, 0) }, () => ZERO_GROUP);
  return [...headGroups, ...zeros, ...tailGroups];
}

function normalizeGroup(group: string): string {
  return parseInt(group, HEX_RADIX).toString(HEX_RADIX);
}

export function getRateLimitKey(ip: string): string {
  const lowered = ip.toLowerCase();

  if (isIPv4(lowered)) {
    return lowered;
  }

  if (lowered.startsWith(IPV4_MAPPED_PREFIX)) {
    const mapped = lowered.slice(IPV4_MAPPED_PREFIX.length);
    if (isIPv4(mapped)) {
      return mapped;
    }
  }

  const withoutZone = lowered.split(IPV6_ZONE_SEPARATOR)[0];
  if (!isIPv6(withoutZone)) {
    return lowered;
  }

  const prefix = expandIpv6(withoutZone)
    .slice(0, IPV6_PREFIX_GROUP_COUNT)
    .map(normalizeGroup)
    .join(IPV6_GROUP_SEPARATOR);
  return `${prefix}${IPV6_PREFIX_SUFFIX}`;
}

export function hashClientKey(key: string, secret: Uint8Array): string {
  return createHmac(HASH_ALGORITHM, secret)
    .update(`${HASH_CONTEXT}${key}`)
    .digest(HASH_ENCODING);
}
