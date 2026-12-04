import 'server-only';

import { wrap_snapshots } from '@/db/schema';

const SNAPSHOT_STATS_COLUMNS = {
  year: wrap_snapshots.year,
  launches: wrap_snapshots.launches,
  votesReceived: wrap_snapshots.votesReceived,
  comments: wrap_snapshots.comments,
  numberOneCount: wrap_snapshots.numberOneCount,
  bestDailyRank: wrap_snapshots.bestDailyRank,
  bestYearlyRank: wrap_snapshots.bestYearlyRank,
};

const SNAPSHOT_IDENTITY_COLUMNS = {
  name: wrap_snapshots.name,
  avatarUrl: wrap_snapshots.avatarUrl,
};

export const LEADERBOARD_MAKER_COLUMNS = {
  username: wrap_snapshots.username,
  ...SNAPSHOT_IDENTITY_COLUMNS,
  ...SNAPSHOT_STATS_COLUMNS,
};

export const PUBLIC_SNAPSHOT_COLUMNS = {
  ...SNAPSHOT_STATS_COLUMNS,
  ...SNAPSHOT_IDENTITY_COLUMNS,
  headline: wrap_snapshots.headline,
  bestLaunchThumbnailUrl: wrap_snapshots.bestLaunchThumbnailUrl,
  revealedAt: wrap_snapshots.revealedAt,
};
