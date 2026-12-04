import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  BASELINE_LAST_TAG,
  buildBaselineSql,
  hashMigrationSql,
  selectBaselineEntries,
  type TJournalEntry,
} from '../lib/migration-baseline';

const MIGRATIONS_DIR = join(process.cwd(), 'db', 'migrations');
const OUTPUT_FILE = join(process.cwd(), 'scripts', 'baseline-migrations.sql');

const journal: { entries: TJournalEntry[] } = JSON.parse(
  readFileSync(join(MIGRATIONS_DIR, 'meta', '_journal.json'), 'utf8'),
);

const rows = selectBaselineEntries(journal.entries, BASELINE_LAST_TAG).map(entry => ({
  tag: entry.tag,
  createdAt: entry.when,
  hash: hashMigrationSql(readFileSync(join(MIGRATIONS_DIR, `${entry.tag}.sql`), 'utf8')),
}));

writeFileSync(OUTPUT_FILE, buildBaselineSql(rows));
