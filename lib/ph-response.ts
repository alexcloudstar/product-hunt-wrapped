import type { TLaunchGoals } from './launch-goal';
import type { TLeaderboardPosition } from './leaderboard-position';
import type { TPersonaRarity } from './persona-rarity';
import type { TLaunch, TLaunchTopics } from './year-stats';

export type TGetUserDataError = 'unauthenticated' | 'rate_limited' | 'ph_error';

type TPhMadePosts = {
  totalCount: number;
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  nodes: TLaunch[];
};

type TLaunchRanks = Pick<TLaunch, 'dailyRank' | 'weeklyRank' | 'monthlyRank' | 'yearlyRank'>;

type TPhViewerUser = {
  username: string;
  name: string;
  headline: string | null;
  profileImage: string;
  createdAt: string;
  votedPosts: { totalCount: number };
  submittedPosts: { totalCount: number };
  madePosts: TPhMadePosts;
};

export type TPhViewerPage = {
  data: { viewer: { user: TPhViewerUser } };
};

export type TWrapProfile = {
  username: string;
  name: string;
  headline: string | null;
  profileImage: string;
  createdAt: string;
  votedCount: number;
  huntedCount: number;
};

export type TWrapData = {
  profile: TWrapProfile;
  launches: TLaunch[];
  isTruncated: boolean;
};

export type TWrapAccount = {
  hasOptedOut: boolean;
  hasPublicPage: boolean;
  revealedYears: number[];
  launchGoals: TLaunchGoals;
  thumbnails: Record<string, string | null>;
  leaderboardPositions: Record<number, TLeaderboardPosition>;
  personaRarity: TPersonaRarity;
};

export type TCollectWrapResult =
  { ok: true; data: TWrapData } | { ok: false; error: TGetUserDataError };

export type TGetUserDataResult =
  { ok: true; data: TWrapData; account: TWrapAccount } | { ok: false; error: TGetUserDataError };

export type TPhPageResult =
  { ok: true; page: TPhViewerPage } | { ok: false; error: TGetUserDataError };

type TPhFailure = { ok: false; error: TGetUserDataError };

const STATUS_UNAUTHORIZED = 401;
const STATUS_RATE_LIMITED = 429;
const STATUS_SUCCESS_MIN = 200;
const STATUS_SUCCESS_MAX = 299;
const RATE_LIMIT_ERROR_CODE = 'rate_limit_reached';
const NO_TEXT = '';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value !== '';
}

function readViewerUser(body: Record<string, unknown>): Record<string, unknown> | undefined {
  const { data } = body;
  if (!isRecord(data)) {
    return undefined;
  }
  const { viewer } = data;
  if (!isRecord(viewer)) {
    return undefined;
  }
  const { user } = viewer;
  return isRecord(user) ? user : undefined;
}

function hasRateLimitError(errors: unknown): boolean {
  return (
    Array.isArray(errors) &&
    errors.some(entry => isRecord(entry) && entry.error === RATE_LIMIT_ERROR_CODE)
  );
}

function classifyEnvelope(status: number, body: unknown): TPhFailure | Record<string, unknown> {
  if (status === STATUS_UNAUTHORIZED) {
    return { ok: false, error: 'unauthenticated' };
  }
  if (status === STATUS_RATE_LIMITED) {
    return { ok: false, error: 'rate_limited' };
  }
  if (status < STATUS_SUCCESS_MIN || status > STATUS_SUCCESS_MAX) {
    return { ok: false, error: 'ph_error' };
  }
  if (!isRecord(body)) {
    return { ok: false, error: 'ph_error' };
  }
  if ('errors' in body) {
    return hasRateLimitError(body.errors)
      ? { ok: false, error: 'rate_limited' }
      : { ok: false, error: 'ph_error' };
  }
  return body;
}

function isFailure(value: TPhFailure | Record<string, unknown>): value is TPhFailure {
  return value.ok === false && typeof value.error === 'string';
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number';
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || isNumber(value);
}

function hasTotalCount(value: unknown): value is { totalCount: number } {
  return isRecord(value) && isNumber(value.totalCount);
}

function readText(value: unknown): string {
  return isString(value) ? value : NO_TEXT;
}

function hasTopicName(node: unknown): node is { name: string } {
  return isRecord(node) && isString(node.name);
}

function parseTopics(value: unknown): TLaunchTopics | undefined {
  if (!isRecord(value) || !Array.isArray(value.nodes)) {
    return undefined;
  }
  return { nodes: value.nodes.filter(hasTopicName).map(({ name }) => ({ name })) };
}

function parseLaunchRanks(value: Record<string, unknown>): TLaunchRanks | null {
  const { dailyRank, weeklyRank, monthlyRank, yearlyRank } = value;
  if (
    !isNullableNumber(dailyRank) ||
    !isNullableNumber(weeklyRank) ||
    !isNullableNumber(monthlyRank) ||
    !isNullableNumber(yearlyRank)
  ) {
    return null;
  }
  return { dailyRank, weeklyRank, monthlyRank, yearlyRank };
}

function parseLaunch(value: unknown): TLaunch | null {
  if (!isRecord(value)) {
    return null;
  }
  const { id, name, createdAt, featuredAt, scheduledAt, votesCount, commentsCount } = value;
  const ranks = parseLaunchRanks(value);
  if (
    ranks === null ||
    !isString(id) ||
    !isString(name) ||
    !isString(createdAt) ||
    !isNullableString(featuredAt) ||
    !isNullableString(scheduledAt) ||
    !isNumber(votesCount) ||
    !isNumber(commentsCount)
  ) {
    return null;
  }
  const topics = parseTopics(value.topics);
  return {
    id,
    name,
    tagline: readText(value.tagline),
    slug: readText(value.slug),
    url: readText(value.url),
    featuredAt,
    scheduledAt,
    createdAt,
    votesCount,
    commentsCount,
    ...ranks,
    ...(topics && { topics }),
  };
}

function parseLaunches(nodes: unknown[]): TLaunch[] | null {
  const launches = nodes.map(parseLaunch);
  return launches.every(launch => launch !== null) ? launches : null;
}

function parseMadePosts(value: unknown): TPhMadePosts | null {
  if (!isRecord(value) || !isNumber(value.totalCount)) {
    return null;
  }
  const { pageInfo, nodes } = value;
  if (
    !isRecord(pageInfo) ||
    typeof pageInfo.hasNextPage !== 'boolean' ||
    !isNullableString(pageInfo.endCursor) ||
    !Array.isArray(nodes)
  ) {
    return null;
  }
  const launches = parseLaunches(nodes);
  if (launches === null) {
    return null;
  }
  return {
    totalCount: value.totalCount,
    pageInfo: { hasNextPage: pageInfo.hasNextPage, endCursor: pageInfo.endCursor },
    nodes: launches,
  };
}

function parseViewerUser(user: Record<string, unknown>): TPhViewerUser | null {
  const { username, name, createdAt, votedPosts, submittedPosts } = user;
  if (
    !isNonEmptyString(username) ||
    !isString(name) ||
    !isString(createdAt) ||
    !hasTotalCount(votedPosts) ||
    !hasTotalCount(submittedPosts)
  ) {
    return null;
  }
  const madePosts = parseMadePosts(user.madePosts);
  if (madePosts === null) {
    return null;
  }
  return {
    username,
    name,
    headline: isString(user.headline) ? user.headline : null,
    profileImage: readText(user.profileImage),
    createdAt,
    votedPosts: { totalCount: votedPosts.totalCount },
    submittedPosts: { totalCount: submittedPosts.totalCount },
    madePosts,
  };
}

function parseViewerPage(envelope: Record<string, unknown>): TPhViewerPage | null {
  const rawUser = readViewerUser(envelope);
  const user = rawUser === undefined ? null : parseViewerUser(rawUser);
  return user === null ? null : { data: { viewer: { user } } };
}

export function classifyPhResponse(status: number, body: unknown): TPhPageResult {
  const envelope = classifyEnvelope(status, body);
  if (isFailure(envelope)) {
    return envelope;
  }
  const page = parseViewerPage(envelope);
  if (page === null) {
    return { ok: false, error: 'ph_error' };
  }
  return { ok: true, page };
}

export function classifyViewerUsername(
  status: number,
  body: unknown,
): { ok: true; username: string } | TPhFailure {
  const envelope = classifyEnvelope(status, body);
  if (isFailure(envelope)) {
    return envelope;
  }
  const username = readViewerUser(envelope)?.username;
  if (!isNonEmptyString(username)) {
    return { ok: false, error: 'ph_error' };
  }
  return { ok: true, username };
}
