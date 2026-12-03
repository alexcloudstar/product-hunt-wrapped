import { formatCount } from './format-count';
import { formatLeaderboardPosition, type LeaderboardPosition } from './leaderboard-position';
import type { WrapAccount } from './ph-response';
import type { Persona } from './personas';
import { getProfileView, getPublicLinkPath } from './profile-view';
import { toDisplayUrl } from './site-url';
import type { Launch, YearStats } from './year-stats';

export type ShareCardRow = {
  label: string;
  value: string;
};

export type ShareCardStats = Pick<YearStats, 'launchCount' | 'upvotesReceived' | 'bestDailyRank'>;

export type ShareCardInput = {
  username: string;
  year: number;
  persona: Persona;
  stats: ShareCardStats;
  globalRank: LeaderboardPosition | null;
  linkUrl: string;
};

export type ShareCardModel = {
  handle: string;
  year: number;
  personaName: string;
  personaDesc: string;
  rows: ShareCardRow[];
  rankRow: ShareCardRow | null;
  linkUrl: string;
  linkLabel: string;
};

type ShareLinkInput = {
  username: string;
  launches: Launch[];
  account: WrapAccount | null;
  revealedYears: number[];
  currentYear: number;
};

const SINGLE_YEAR_COUNT = 1;
const NO_LAUNCHES = 0;
const RESULT_SEPARATOR = ' · ';
const SHARE_IMAGE_EXTENSION = 'png';
const ROW_LABELS = {
  globalRank: 'Global rank',
  bestDay: 'Best day',
  launches: 'Launches',
  upvotes: 'Upvotes',
};

const toRankRow = (label: string, rank: number): ShareCardRow => ({
  label,
  value: `#${formatCount(rank)}`,
});

const toCountRow = (label: string, count: number): ShareCardRow => ({
  label,
  value: formatCount(count),
});

const getRankRow = (
  globalRank: LeaderboardPosition | null,
  bestDailyRank: number | null
): ShareCardRow | null => {
  if (globalRank !== null) {
    return { label: ROW_LABELS.globalRank, value: formatLeaderboardPosition(globalRank) };
  }
  return bestDailyRank === null ? null : toRankRow(ROW_LABELS.bestDay, bestDailyRank);
};

const getCardRows = (
  globalRank: LeaderboardPosition | null,
  { launchCount, upvotesReceived, bestDailyRank }: ShareCardStats
): ShareCardRow[] => {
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
}: ShareCardInput): ShareCardModel {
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

export function getResultText({ personaName, rankRow, year, linkLabel }: ShareCardModel): string {
  const rankParts = rankRow === null ? [] : [`${rankRow.label} ${rankRow.value}`];
  return [personaName, ...rankParts, String(year), linkLabel].join(RESULT_SEPARATOR);
}

export function getIntentText({ personaName, rankRow, year }: ShareCardModel): string {
  const intro = `I'm ${personaName} on Product Hunt Wrapped ${year}.`;
  return rankRow === null ? intro : `${intro} ${rankRow.label}: ${rankRow.value}.`;
}

export function getShareSheetText(model: ShareCardModel): string {
  return `${getIntentText(model)} ${model.linkUrl}`;
}

export function getAvatarAlt(handle: string): string {
  return `Avatar of ${handle}`;
}

export function getShareImageFileName(username: string, year: number): string {
  return `${username}-wrapped-${year}.${SHARE_IMAGE_EXTENSION}`;
}

type GlobalRankInput = {
  account: WrapAccount | null;
  year: number;
  isStatsRemoved: boolean;
};

export function getGlobalRank({
  account,
  year,
  isStatsRemoved,
}: GlobalRankInput): LeaderboardPosition | null {
  if (account === null || isStatsRemoved) return null;
  return account.leaderboardPositions[year] ?? null;
}

export function getShareLinkPath({
  username,
  launches,
  account,
  revealedYears,
  currentYear,
}: ShareLinkInput): string | null {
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

export function getPublicShareText(username: string, persona: Persona, year: number): string {
  return `${username} is ${persona.name} on Product Hunt Wrapped ${year}`;
}

export function getPublicPageTitle(username: string): string {
  return `@${username} on Product Hunt`;
}

export function getPublicPageDescription(persona: Persona, year: number): string {
  return `${persona.name} on Product Hunt Wrapped ${year}`;
}

export function getWrappedYearsLabel(yearCount: number): string {
  const unit = yearCount === SINGLE_YEAR_COUNT ? 'year' : 'years';
  return `Wrapped ${yearCount} ${unit}`;
}
