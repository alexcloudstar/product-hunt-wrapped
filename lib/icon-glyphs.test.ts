import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';

const PROJECT_ROOT = join(__dirname, '..');
const SCANNED_DIRECTORIES = ['app', 'components', 'hooks', 'lib', 'test-support'];
const SOURCE_EXTENSIONS = ['.ts', '.tsx'];
const TEST_FILE_SUFFIX = '.test.ts';
const SATORI_FILE_PATTERN = /^(opengraph|twitter)-image\.tsx$/;
const ICON_GLYPH_PATTERN = /[←-⇿✓✕✗×▲▼▶◀•]/;
const INLINE_SVG_PATTERN = /<svg[\s>]/;
const CUSTOM_ICON_FILES = ['components/ui/ProductHuntMark.tsx'];

const listSourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(entryPath);
    const isSource = SOURCE_EXTENSIONS.some(extension => entry.name.endsWith(extension));
    const isExcluded =
      entry.name.endsWith(TEST_FILE_SUFFIX) || SATORI_FILE_PATTERN.test(entry.name);
    return isSource && !isExcluded ? [entryPath] : [];
  });

const scannedFiles = SCANNED_DIRECTORIES.flatMap(directory =>
  listSourceFiles(join(PROJECT_ROOT, directory)),
).map(filePath => ({
  path: relative(PROJECT_ROOT, filePath),
  source: readFileSync(filePath, 'utf8'),
}));

describe('icons', () => {
  it('uses no arrow, check, cross or bullet glyphs as icons in app, components or lib', () => {
    const offenders = scannedFiles
      .filter(({ source }) => ICON_GLYPH_PATTERN.test(source))
      .map(({ path }) => path);
    assert.deepEqual(offenders, []);
  });

  it('draws inline svg only in the custom icon components', () => {
    const offenders = scannedFiles
      .filter(
        ({ path, source }) => INLINE_SVG_PATTERN.test(source) && !CUSTOM_ICON_FILES.includes(path),
      )
      .map(({ path }) => path);
    assert.deepEqual(offenders, []);
  });
});
