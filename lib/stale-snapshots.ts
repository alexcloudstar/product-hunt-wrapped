import { and, eq, isNull, notInArray, type SQL } from 'drizzle-orm';

import { wrap_snapshots } from '../db/schema';

export type TStaleDeleteScope =
  { kind: 'none' } | { kind: 'unclaimed_years_not_in'; years: number[] };

type TStaleDeleteInput = {
  writtenYears: number[];
  launchCount: number;
  reportedLaunchCount: number | null;
};

const NO_STALE_DELETE: TStaleDeleteScope = { kind: 'none' };

export function getStaleDeleteScope({
  writtenYears,
  launchCount,
  reportedLaunchCount,
}: TStaleDeleteInput): TStaleDeleteScope {
  const isCompleteResponse = reportedLaunchCount === launchCount;
  if (writtenYears.length === 0 || !isCompleteResponse) {
    return NO_STALE_DELETE;
  }
  return { kind: 'unclaimed_years_not_in', years: writtenYears };
}

export function getStaleSnapshotCondition(username: string, scope: TStaleDeleteScope): SQL | null {
  if (scope.kind === 'none') {
    return null;
  }
  return (
    and(
      eq(wrap_snapshots.username, username),
      notInArray(wrap_snapshots.year, scope.years),
      isNull(wrap_snapshots.revealedAt),
      isNull(wrap_snapshots.launchGoal),
    ) ?? null
  );
}

export const readReportedLaunchCount = ({ totalCount }: { totalCount: unknown }): number | null =>
  typeof totalCount === 'number' && Number.isInteger(totalCount) && totalCount >= 0
    ? totalCount
    : null;
