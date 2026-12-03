import type { LaunchGoals } from './launch-goal';
import type { LeaderboardPosition } from './leaderboard-position';
import type { PersonaRarity } from './persona-rarity';
import type { Launch } from './year-stats';

export type GetUserDataError = 'unauthenticated' | 'rate_limited' | 'ph_error';

export type PhViewerPage = {
  data: {
    viewer: {
      user: {
        username: string;
        name: string;
        headline: string | null;
        profileImage: string;
        createdAt: string;
        votedPosts: { totalCount: number };
        submittedPosts: { totalCount: number };
        madePosts: {
          totalCount: number;
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
          nodes: Launch[];
        };
      };
    };
  };
};

export type WrapProfile = {
  username: string;
  name: string;
  headline: string | null;
  profileImage: string;
  createdAt: string;
  votedCount: number;
  huntedCount: number;
};

export type WrapData = {
  profile: WrapProfile;
  launches: Launch[];
  isTruncated: boolean;
};

export type WrapAccount = {
  hasOptedOut: boolean;
  hasPublicPage: boolean;
  revealedYears: number[];
  launchGoals: LaunchGoals;
  thumbnails: Record<string, string | null>;
  leaderboardPositions: Record<number, LeaderboardPosition>;
  personaRarity: PersonaRarity;
};

export type CollectWrapResult =
  | { ok: true; data: WrapData }
  | { ok: false; error: GetUserDataError };

export type GetUserDataResult =
  | { ok: true; data: WrapData; account: WrapAccount }
  | { ok: false; error: GetUserDataError };

export type PhPageResult =
  | { ok: true; page: PhViewerPage }
  | { ok: false; error: GetUserDataError };

type PhFailure = { ok: false; error: GetUserDataError };

const STATUS_UNAUTHORIZED = 401;
const STATUS_RATE_LIMITED = 429;
const STATUS_SUCCESS_MIN = 200;
const STATUS_SUCCESS_MAX = 299;
const RATE_LIMIT_ERROR_CODE = 'rate_limit_reached';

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
    errors.some((entry) => isRecord(entry) && entry.error === RATE_LIMIT_ERROR_CODE)
  );
}

function classifyEnvelope(status: number, body: unknown): PhFailure | Record<string, unknown> {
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

function isFailure(value: PhFailure | Record<string, unknown>): value is PhFailure {
  return value.ok === false && typeof value.error === 'string';
}

function hasValidMadePosts(user: Record<string, unknown>): boolean {
  const { madePosts } = user;
  if (!isRecord(madePosts)) {
    return false;
  }
  const { pageInfo, nodes } = madePosts;
  return isRecord(pageInfo) && typeof pageInfo.hasNextPage === 'boolean' && Array.isArray(nodes);
}

export function classifyPhResponse(status: number, body: unknown): PhPageResult {
  const envelope = classifyEnvelope(status, body);
  if (isFailure(envelope)) {
    return envelope;
  }
  const user = readViewerUser(envelope);
  if (user === undefined || !isNonEmptyString(user.username) || !hasValidMadePosts(user)) {
    return { ok: false, error: 'ph_error' };
  }
  return { ok: true, page: envelope as PhViewerPage };
}

export function classifyViewerUsername(
  status: number,
  body: unknown,
): { ok: true; username: string } | PhFailure {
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
