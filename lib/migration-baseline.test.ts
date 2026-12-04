import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  BASELINE_LAST_TAG,
  buildBaselineSql,
  hashMigrationSql,
  selectBaselineEntries,
  type TJournalEntry,
} from './migration-baseline';

const MIGRATIONS_DIR = join(process.cwd(), 'db', 'migrations');
const BASELINE_FILE = join(process.cwd(), 'scripts', 'baseline-migrations.sql');
const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

const ENTRIES: TJournalEntry[] = [
  { tag: '0000_first', when: 100 },
  { tag: '0001_second', when: 200 },
  { tag: '0002_third', when: 300 },
];

function readJournal(): TJournalEntry[] {
  const journal: { entries: TJournalEntry[] } = JSON.parse(
    readFileSync(join(MIGRATIONS_DIR, 'meta', '_journal.json'), 'utf8'),
  );
  return journal.entries;
}

test('hashes migration SQL with sha256 hex like drizzle does', () => {
  assert.equal(hashMigrationSql(''), EMPTY_SHA256);
  assert.notEqual(hashMigrationSql('SELECT 1;\n'), hashMigrationSql('SELECT 2;\n'));
});

test('selects entries up to and including the last baseline tag', () => {
  assert.deepEqual(
    selectBaselineEntries(ENTRIES, '0001_second').map(entry => entry.tag),
    ['0000_first', '0001_second'],
  );
});

test('throws when the last baseline tag is not in the journal', () => {
  assert.throws(() => selectBaselineEntries(ENTRIES, '0009_missing'), /0009_missing/);
});

test('baseline SQL is idempotent and creates drizzle migrations table', () => {
  const sql = buildBaselineSql([
    { hash: 'aaa', createdAt: 100, tag: '0000_first' },
    { hash: 'bbb', createdAt: 200, tag: '0001_second' },
  ]);

  assert.match(sql, /CREATE SCHEMA IF NOT EXISTS "drizzle"/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS "drizzle"\."__drizzle_migrations"/);
  assert.match(sql, /id SERIAL PRIMARY KEY/);
  assert.match(sql, /hash text NOT NULL/);
  assert.match(sql, /created_at bigint/);
  assert.match(sql, /WHERE NOT EXISTS/);
  assert.match(sql, /\('aaa', 100\)/);
  assert.match(sql, /\('bbb', 200\)/);
  assert.ok(sql.indexOf("'aaa'") < sql.indexOf("'bbb'"));
});

test('committed baseline file matches the journal and migration files', () => {
  const entries = selectBaselineEntries(readJournal(), BASELINE_LAST_TAG);
  const rows = entries.map(entry => ({
    tag: entry.tag,
    createdAt: entry.when,
    hash: hashMigrationSql(readFileSync(join(MIGRATIONS_DIR, `${entry.tag}.sql`), 'utf8')),
  }));

  assert.equal(readFileSync(BASELINE_FILE, 'utf8'), buildBaselineSql(rows));
});
