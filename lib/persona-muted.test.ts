import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const GLOBALS_CSS = readFileSync(join(ROOT, 'app', 'globals.css'), 'utf8');
const SCANNED_DIRECTORIES = ['app', 'components', 'hooks', 'lib', 'test-support'];
const SOURCE_EXTENSIONS = ['.ts', '.tsx'];
const TEST_FILE_SUFFIX = '.test.ts';
const CONTRAST_TESTED_INK_PERCENT = 70;
const MUTED_TOKEN_PATTERN =
  /--color-persona-muted:\s*color-mix\(in oklab,\s*var\(--persona-ink\)\s*(\d+)%,\s*transparent\);/;
const RAW_MUTED_INK_PATTERN = /(?<![\w-])(?:[a-z-]+:)*text-persona-ink\/70(?![\w-])/;

const listSourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(entryPath);
    const isSource = SOURCE_EXTENSIONS.some(extension => entry.name.endsWith(extension));
    return isSource && !entry.name.endsWith(TEST_FILE_SUFFIX) ? [entryPath] : [];
  });

test('the muted text token mixes the persona ink at the contrast-tested strength', () => {
  const match = GLOBALS_CSS.match(MUTED_TOKEN_PATTERN);
  assert.ok(match, 'globals.css defines --color-persona-muted from --persona-ink');
  assert.equal(Number(match[1]), CONTRAST_TESTED_INK_PERCENT);
});

test('no source file spells out the muted ink instead of using the token', () => {
  const offenders = SCANNED_DIRECTORIES.flatMap(directory => listSourceFiles(join(ROOT, directory)))
    .filter(path => RAW_MUTED_INK_PATTERN.test(readFileSync(path, 'utf8')))
    .map(path => relative(ROOT, path));
  assert.deepEqual(offenders, []);
});
