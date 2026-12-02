import type { TUserData } from '@/app/actions/getUserData';

export type GetUserDataError = 'unauthenticated' | 'rate_limited' | 'ph_error';

export type GetUserDataResult =
  | { ok: true; data: TUserData }
  | { ok: false; error: GetUserDataError };

const STATUS_UNAUTHORIZED = 401;
const STATUS_RATE_LIMITED = 429;
const STATUS_SUCCESS_MIN = 200;
const STATUS_SUCCESS_MAX = 299;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readUsername(body: Record<string, unknown>): unknown {
  const { data } = body;
  if (!isRecord(data)) {
    return undefined;
  }
  const { viewer } = data;
  if (!isRecord(viewer)) {
    return undefined;
  }
  const { user } = viewer;
  if (!isRecord(user)) {
    return undefined;
  }
  return user.username;
}

export function classifyPhResponse(status: number, body: unknown): GetUserDataResult {
  if (status === STATUS_UNAUTHORIZED) {
    return { ok: false, error: 'unauthenticated' };
  }
  if (status === STATUS_RATE_LIMITED) {
    return { ok: false, error: 'rate_limited' };
  }
  if (status < STATUS_SUCCESS_MIN || status > STATUS_SUCCESS_MAX) {
    return { ok: false, error: 'ph_error' };
  }
  if (!isRecord(body) || 'errors' in body) {
    return { ok: false, error: 'ph_error' };
  }
  if (typeof readUsername(body) !== 'string') {
    return { ok: false, error: 'ph_error' };
  }
  return { ok: true, data: body as TUserData };
}
