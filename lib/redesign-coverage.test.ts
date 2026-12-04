import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { describe, it } from 'node:test';

import { findLegacyClasses } from '@/test-support/legacy-classes';

const PROJECT_ROOT = join(__dirname, '..');
const SCANNED_DIRECTORIES = ['components', 'app'];
const TSX_EXTENSION = '.tsx';
const EXCLUDED_FILE_NAMES = ['opengraph-image.tsx', 'twitter-image.tsx'];
const MAX_FILE_LINES = 400;

const listTsxFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) return listTsxFiles(entryPath);
    return entry.name.endsWith(TSX_EXTENSION) ? [entryPath] : [];
  });

const scannedFiles = SCANNED_DIRECTORIES.flatMap(directory =>
  listTsxFiles(join(PROJECT_ROOT, directory)),
).filter(filePath => !EXCLUDED_FILE_NAMES.includes(basename(filePath)));

const countLines = (source: string): number => source.split('\n').length;

describe('redesign coverage', () => {
  it('scans at least one file in each directory', () => {
    for (const directory of SCANNED_DIRECTORIES) {
      const prefix = join(PROJECT_ROOT, directory);
      assert.ok(
        scannedFiles.some(filePath => filePath.startsWith(prefix)),
        directory,
      );
    }
  });

  for (const filePath of scannedFiles) {
    const label = relative(PROJECT_ROOT, filePath);
    const source = readFileSync(filePath, 'utf8');

    it(`${label} has no legacy classes`, () => {
      assert.deepEqual(findLegacyClasses(source), []);
    });

    it(`${label} stays within ${MAX_FILE_LINES} lines`, () => {
      assert.ok(countLines(source) <= MAX_FILE_LINES, `${countLines(source)} lines`);
    });
  }
});
