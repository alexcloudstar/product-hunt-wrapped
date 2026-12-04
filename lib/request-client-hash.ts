import 'server-only';

import { headers } from 'next/headers';

import { getClientIp, getRateLimitKey, hashClientKey } from './client-ip';
import { getRoadmapHashKey } from './env';

export async function getRequestClientHash(): Promise<string | null> {
  const clientIp = getClientIp(await headers());
  if (!clientIp) {
    return null;
  }
  return hashClientKey(getRateLimitKey(clientIp), getRoadmapHashKey());
}
