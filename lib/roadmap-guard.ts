export const VOTE_LIMIT_PER_WINDOW = 30;
export const VOTE_WINDOW_HOURS = 1;
export const SUGGESTION_LIMIT_PER_WINDOW = 3;
export const SUGGESTION_WINDOW_HOURS = 24;
export const SUGGESTION_MIN_LENGTH = 3;
export const SUGGESTION_MAX_LENGTH = 255;
export const MAX_CODE_ATTEMPTS = 3;
export const CODE_PREFIX_MAX_LENGTH = 12;
export const FALLBACK_CODE_PREFIX = 'MOD';
export const FOREIGN_KEY_VIOLATION = '23503';

const MAX_CAUSE_DEPTH = 5;
const CODE_SUFFIX_MIN = 1000;
const CODE_SUFFIX_RANGE = 9000;
const CODE_SEPARATOR = '_';
const WORD_SEPARATOR = /\s+/;
const NON_LETTERS = /[^a-zA-Z]/g;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SuggestionFailureReason = 'too_short' | 'too_long' | 'rate_limited' | 'server_error';
export type VoteFailureReason =
  | 'invalid_suggestion'
  | 'already_voted'
  | 'rate_limited'
  | 'server_error';

export type SuggestionResult =
  | { ok: true; code: string }
  | { ok: false; reason: SuggestionFailureReason };
export type VoteResult = { ok: true } | { ok: false; reason: VoteFailureReason };

type TitleValidation =
  | { ok: true; title: string }
  | { ok: false; reason: Extract<SuggestionFailureReason, 'too_short' | 'too_long'> };

export function isOverLimit(count: number, limit: number): boolean {
  return count >= limit;
}

function countCharacters(value: string): number {
  return Array.from(value).length;
}

export function validateSuggestionTitle(input: unknown): TitleValidation {
  if (typeof input !== 'string') {
    return { ok: false, reason: 'too_short' };
  }

  const title = input.trim();
  const length = countCharacters(title);

  if (length < SUGGESTION_MIN_LENGTH) {
    return { ok: false, reason: 'too_short' };
  }
  if (length > SUGGESTION_MAX_LENGTH) {
    return { ok: false, reason: 'too_long' };
  }
  return { ok: true, title };
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

export function buildSuggestionCode(title: string, random: () => number = Math.random): string {
  const firstWord = title.trim().split(WORD_SEPARATOR)[0] ?? '';
  const letters = firstWord.replace(NON_LETTERS, '').toUpperCase();
  const prefix = letters.slice(0, CODE_PREFIX_MAX_LENGTH) || FALLBACK_CODE_PREFIX;
  const suffix = CODE_SUFFIX_MIN + Math.floor(random() * CODE_SUFFIX_RANGE);
  return `${prefix}${CODE_SEPARATOR}${suffix}`;
}

function readCode(error: object): unknown {
  return 'code' in error ? error.code : undefined;
}

function readCause(error: object): unknown {
  return 'cause' in error ? error.cause : undefined;
}

export function hasPostgresErrorCode(error: unknown, code: string): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth += 1) {
    if (typeof current !== 'object' || current === null) {
      return false;
    }
    if (readCode(current) === code) {
      return true;
    }
    current = readCause(current);
  }
  return false;
}
