import { getPublicProfile } from '@/app/actions/getPublicProfile';
import {
  resolveCompareParams,
  resolveCompareState,
  type CompareResult,
} from '@/lib/compare';

export async function getComparison(rawLeft: string, rawRight: string): Promise<CompareResult> {
  const params = resolveCompareParams(rawLeft, rawRight);
  if (params.status !== 'pair') return params;

  const { usernames } = params;
  const [left, right] = await Promise.all([
    getPublicProfile(usernames.left),
    getPublicProfile(usernames.right),
  ]);
  return resolveCompareState(usernames, { left, right });
}
