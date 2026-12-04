import { STAT_LABELS } from '@/lib/copy/stat-labels';

import { formatCount, pluralize } from './format-count';
import { formatLeaderboardPosition, type TLeaderboardPosition } from './leaderboard-position';
import type { TWrapAccount } from './ph-response';
import type { TPersona } from './personas';
import { getProfileView, getPublicLinkPath } from './profile-view';
import { toDisplayUrl } from './site-url';
import type { TLaunch, TYearStats } from './year-stats';

type TShareCardRow = {
  label: string;
  value: string;
};

type TShareCardStats = Pick<TYearStats, 'launchCount' | 'upvotesReceived' | 'bestDailyRank'>;

export type TShareCardInput = {
  username: string;
  year: number;
  persona: TPersona;
  stats: TShareCardStats;
  globalRank: TLeaderboardPosition | null;
  linkUrl: string;
};

export type TShareCardModel = {
  handle: string;
  year: number;
  personaName: string;
  personaDesc: string;
  rows: TShareCardRow[];
  rankRow: TShareCardRow | null;
  linkUrl: string;
  linkLabel: string;
};

type TShareLinkInput = {
  username: string;
  launches: TLaunch[];
  account: TWrapAccount | null;
  revealedYears: number[];
  currentYear: number;
};

const NO_LAUNCHES = 0;
const RESULT_SEPARATOR = ' · ';
const SHARE_IMAGE_EXTENSION = 'png';
const ROW_LABELS = {
  globalRank: 'Global rank',
  bestDay: STAT_LABELS.bestDay,
  launches: STAT_LABELS.launches,
  upvotes: STAT_LABELS.upvotes,
};

const toRankRow = (label: string, rank: number): TShareCardRow => ({
  label,
  value: `#${formatCount(rank)}`,
});

const toCountRow = (label: string, count: number): TShareCardRow => ({
  label,
  value: formatCount(count),
});

const getRankRow = (
  globalRank: TLeaderboardPosition | null,
  bestDailyRank: number | null,
): TShareCardRow | null => {
  if (globalRank !== null) {
    return { label: ROW_LABELS.globalRank, value: formatLeaderboardPosition(globalRank) };
  }
  return bestDailyRank === null ? null : toRankRow(ROW_LABELS.bestDay, bestDailyRank);
};

const getCardRows = (
  globalRank: TLeaderboardPosition | null,
  { launchCount, upvotesReceived, bestDailyRank }: TShareCardStats,
): TShareCardRow[] => {
  const rankRow = getRankRow(globalRank, bestDailyRank);
  const rows = [rankRow ?? toCountRow(ROW_LABELS.launches, launchCount)];
  if (globalRank !== null && bestDailyRank !== null) {
    rows.push(toRankRow(ROW_LABELS.bestDay, bestDailyRank));
  }
  if (launchCount > NO_LAUNCHES) {
    rows.push(toCountRow(ROW_LABELS.upvotes, upvotesReceived));
  }
  return rows;
};

export function getShareCardModel({
  username,
  year,
  persona,
  stats,
  globalRank,
  linkUrl,
}: TShareCardInput): TShareCardModel {
  return {
    handle: `@${username}`,
    year,
    personaName: persona.name,
    personaDesc: persona.desc,
    rows: getCardRows(globalRank, stats),
    rankRow: getRankRow(globalRank, stats.bestDailyRank),
    linkUrl,
    linkLabel: toDisplayUrl(linkUrl),
  };
}

export function getResultText({ personaName, rankRow, year, linkLabel }: TShareCardModel): string {
  const rankParts = rankRow === null ? [] : [`${rankRow.label} ${rankRow.value}`];
  return [personaName, ...rankParts, String(year), linkLabel].join(RESULT_SEPARATOR);
}

export function getIntentText({ personaName, rankRow, year }: TShareCardModel): string {
  const intro = `I'm ${personaName} on Product Hunt Wrapped ${year}.`;
  return rankRow === null ? intro : `${intro} ${rankRow.label}: ${rankRow.value}.`;
}

export function getShareSheetText(model: TShareCardModel): string {
  return `${getIntentText(model)} ${model.linkUrl}`;
}

export function getAvatarAlt(handle: string): string {
  return `Avatar of ${handle}`;
}

export function getShareImageFileName(username: string, year: number): string {
  return `${username}-wrapped-${year}.${SHARE_IMAGE_EXTENSION}`;
}

type TGlobalRankInput = {
  account: TWrapAccount | null;
  year: number;
  isStatsRemoved: boolean;
};

export function getGlobalRank({
  account,
  year,
  isStatsRemoved,
}: TGlobalRankInput): TLeaderboardPosition | null {
  if (account === null || isStatsRemoved) return null;
  return account.leaderboardPositions[year] ?? null;
}

export function getShareLinkPath({
  username,
  launches,
  account,
  revealedYears,
  currentYear,
}: TShareLinkInput): string | null {
  if (account === null || account.hasOptedOut) return null;
  const models = getProfileView({
    launches,
    currentYear,
    thumbnails: account.thumbnails,
    revealedYears,
  });
  return getPublicLinkPath({
    username,
    hasPublicPage: account.hasPublicPage,
    models,
    sessionRevealedYears: revealedYears,
    savedRevealedYears: account.revealedYears,
  });
}

export function getPublicShareText(username: string, persona: TPersona, year: number): string {
  return `${username} is ${persona.name} on Product Hunt Wrapped ${year}`;
}

export function getPublicPageTitle(username: string): string {
  return `@${username} on Product Hunt`;
}

export function getPublicPageDescription(persona: TPersona, year: number): string {
  return `${persona.name} on Product Hunt Wrapped ${year}`;
}

export function getWrappedYearsLabel(yearCount: number): string {
  const unit = pluralize(yearCount, 'year', 'years');
  return `Wrapped ${yearCount} ${unit}`;
}
