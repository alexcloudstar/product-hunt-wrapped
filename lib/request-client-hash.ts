import { headers } from 'next/headers';

import { getClientIp, getRateLimitKey, hashClientKey } from './client-ip';
import { getEnv } from './env';

export async function getRequestClientHash(): Promise<string> {
  const clientIp = getClientIp(await headers());
  return hashClientKey(getRateLimitKey(clientIp), getEnv().sessionKey);
}
