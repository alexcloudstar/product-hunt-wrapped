import 'server-only';

import { resolveCompareParams, resolveCompareState, type TCompareResult } from '@/lib/compare';
import { getPublicProfile } from '@/lib/server/public-profile';

export async function getComparison(rawLeft: string, rawRight: string): Promise<TCompareResult> {
  const params = resolveCompareParams(rawLeft, rawRight);
  if (params.status !== 'pair') return params;

  const { usernames } = params;
  const [left, right] = await Promise.all([
    getPublicProfile(usernames.left),
    getPublicProfile(usernames.right),
  ]);
  return resolveCompareState(usernames, { left, right });
}
