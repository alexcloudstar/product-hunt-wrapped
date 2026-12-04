import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';

const PROJECT_ROOT = join(__dirname, '..');
const SCANNED_DIRECTORIES = ['app', 'components', 'hooks', 'lib', 'test-support'];
const SOURCE_EXTENSIONS = ['.ts', '.tsx'];
const TEST_FILE_SUFFIX = '.test.ts';
const ARBITRARY_VALUE_PATTERN = /(?<![\w-])(?:[a-z0-9-]+:)*-?[a-z][a-z0-9-]*-\[[^\]\s'"`]+\]/g;
const ARBITRARY_OPACITY_PATTERN = /(?<![\w-])[a-z][a-z0-9-]*\/\[[0-9.]+%?\]/g;
const ARBITRARY_PROPERTY_PATTERN = /(?<![\w\]])\[(?:&|[a-z-]+:)[^\]\s'"`]*\](?::[a-z-]+)?/g;
const CLASS_PATTERNS = [
  ARBITRARY_VALUE_PATTERN,
  ARBITRARY_OPACITY_PATTERN,
  ARBITRARY_PROPERTY_PATTERN,
];

const listSourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(entryPath);
    const isSource = SOURCE_EXTENSIONS.some(extension => entry.name.endsWith(extension));
    return isSource && !entry.name.endsWith(TEST_FILE_SUFFIX) ? [entryPath] : [];
  });

const findArbitraryClasses = (source: string): string[] =>
  CLASS_PATTERNS.flatMap(pattern => source.match(pattern) ?? []);

const scannedFiles = SCANNED_DIRECTORIES.flatMap(directory =>
  listSourceFiles(join(PROJECT_ROOT, directory)),
);

describe('semantic classes', () => {
  it('detects arbitrary values, opacities, properties and variants', () => {
    assert.deepEqual(findArbitraryClasses("'text-[11px] lg:text-[22px]'"), [
      'text-[11px]',
      'lg:text-[22px]',
    ]);
    assert.deepEqual(findArbitraryClasses("'min-[400px]:w-8'"), ['min-[400px]']);
    assert.deepEqual(findArbitraryClasses("'bg-white/[0.05]'"), ['bg-white/[0.05]']);
    assert.deepEqual(findArbitraryClasses("'[appearance:textfield]'"), ['[appearance:textfield]']);
    assert.deepEqual(findArbitraryClasses("'[&::-webkit-scrollbar]:hidden'"), [
      '[&::-webkit-scrollbar]:hidden',
    ]);
  });

  it('ignores regexes, index signatures and dynamic route paths', () => {
    assert.deepEqual(findArbitraryClasses('/^[0-9a-f]{8}-[0-9a-f]{4}$/i'), []);
    assert.deepEqual(findArbitraryClasses('type T = { [key: string]: number }'), []);
    assert.deepEqual(findArbitraryClasses("'app/u/[username]/page'"), []);
    assert.deepEqual(findArbitraryClasses("'text-label rounded-card xs:w-8'"), []);
  });

  it('uses no arbitrary Tailwind classes in app, components or lib', () => {
    const offenders = scannedFiles.flatMap(filePath =>
      findArbitraryClasses(readFileSync(filePath, 'utf8')).map(
        match => `${relative(PROJECT_ROOT, filePath)}: ${match}`,
      ),
    );
    assert.deepEqual(offenders, []);
  });
});
