import { isOverLimit } from './roadmap-guard';

export const SUGGESTION_LOCK_NAMESPACE = 41_001;
export const VOTE_LOCK_NAMESPACE = 41_002;

const NUMERIC_PATTERN = /^\d+$/;
const TOTAL_FIELD = 'total';
const SUGGESTION_INSERTED_FIELD = 'code';
const VOTE_INSERTED_FIELD = 'id';

export type TSuggestionOutcome =
  { kind: 'inserted'; code: string } | { kind: 'rate_limited' } | { kind: 'code_taken' };

export type TVoteOutcome = 'inserted' | 'rate_limited' | 'already_voted';

type TGuardedInsertRow = { total: number; inserted: string | null };

function readTotal(value: unknown): number {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return value;
  }
  if (typeof value === 'string' && NUMERIC_PATTERN.test(value)) {
    return Number(value);
  }
  throw new Error(`Unexpected rate limit count: ${String(value)}`);
}

function readInserted(value: unknown): string | null {
  if (value === null || typeof value === 'string') {
    return value;
  }
  throw new Error(`Unexpected inserted value: ${String(value)}`);
}

function readGuardedInsertRow(rows: unknown, insertedField: string): TGuardedInsertRow {
  const row: unknown = Array.isArray(rows) ? rows[0] : undefined;
  if (typeof row !== 'object' || row === null || !(TOTAL_FIELD in row) || !(insertedField in row)) {
    throw new Error('Guarded insert returned no result row');
  }
  const fields = new Map(Object.entries(row));
  return {
    total: readTotal(fields.get(TOTAL_FIELD)),
    inserted: readInserted(fields.get(insertedField)),
  };
}

export function readSuggestionOutcome(rows: unknown, limit: number): TSuggestionOutcome {
  const { total, inserted } = readGuardedInsertRow(rows, SUGGESTION_INSERTED_FIELD);
  if (inserted) {
    return { kind: 'inserted', code: inserted };
  }
  return isOverLimit(total, limit) ? { kind: 'rate_limited' } : { kind: 'code_taken' };
}

export function readVoteOutcome(rows: unknown, limit: number): TVoteOutcome {
  const { total, inserted } = readGuardedInsertRow(rows, VOTE_INSERTED_FIELD);
  if (inserted) {
    return 'inserted';
  }
  return isOverLimit(total, limit) ? 'rate_limited' : 'already_voted';
}
