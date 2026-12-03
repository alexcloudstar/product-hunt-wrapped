import { createHash } from 'node:crypto';

export const BASELINE_LAST_TAG = '0006_roadmap_guard';

const MIGRATIONS_SCHEMA = 'drizzle';
const MIGRATIONS_TABLE = '__drizzle_migrations';
const QUALIFIED_TABLE = `"${MIGRATIONS_SCHEMA}"."${MIGRATIONS_TABLE}"`;

export type JournalEntry = {
  tag: string;
  when: number;
};

export type BaselineRow = {
  tag: string;
  hash: string;
  createdAt: number;
};

export function hashMigrationSql(migrationSql: string): string {
  return createHash('sha256').update(migrationSql).digest('hex');
}

export function selectBaselineEntries(
  entries: JournalEntry[],
  lastTag: string
): JournalEntry[] {
  const lastIndex = entries.findIndex(entry => entry.tag === lastTag);
  if (lastIndex === -1) {
    throw new Error(`Baseline tag ${lastTag} is not in the migration journal`);
  }
  return entries.slice(0, lastIndex + 1);
}

export function buildBaselineSql(rows: BaselineRow[]): string {
  const values = rows.map(row => `  ('${row.hash}', ${row.createdAt})`).join(',\n');

  return `CREATE SCHEMA IF NOT EXISTS "${MIGRATIONS_SCHEMA}";

CREATE TABLE IF NOT EXISTS ${QUALIFIED_TABLE} (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
);

INSERT INTO ${QUALIFIED_TABLE} ("hash", "created_at")
SELECT baseline.hash, baseline.created_at
FROM (VALUES
${values}
) AS baseline (hash, created_at)
WHERE NOT EXISTS (
  SELECT 1 FROM ${QUALIFIED_TABLE} existing WHERE existing.hash = baseline.hash
);
`;
}
