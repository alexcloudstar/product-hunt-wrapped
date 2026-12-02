import type { WrapProfile } from './ph-response';
import type { YearStats } from './year-stats';

export type SnapshotRow = {
  username: string;
  year: number;
  avatarUrl: string;
  launches: number;
  votesReceived: number;
  comments: number;
  numberOneCount: number;
  bestDailyRank: number | null;
  bestYearlyRank: number | null;
};

type SnapshotWriteInput = {
  isTruncated: boolean;
  launchCount: number;
  optedOut: boolean;
};

const MIN_LAUNCHES_FOR_SNAPSHOT = 1;

export function toSnapshotRow(profile: WrapProfile, stats: YearStats): SnapshotRow {
  return {
    username: profile.username,
    year: stats.year,
    avatarUrl: profile.profileImage,
    launches: stats.launchCount,
    votesReceived: stats.upvotesReceived,
    comments: stats.comments,
    numberOneCount: stats.numberOneCount,
    bestDailyRank: stats.bestDailyRank,
    bestYearlyRank: stats.bestYearlyRank,
  };
}

export function shouldWriteSnapshot({
  isTruncated,
  launchCount,
  optedOut,
}: SnapshotWriteInput): boolean {
  return !isTruncated && !optedOut && launchCount >= MIN_LAUNCHES_FOR_SNAPSHOT;
}
