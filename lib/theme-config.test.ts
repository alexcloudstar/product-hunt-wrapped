import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { PH_ORANGE } from './brand';

const ROOT = process.cwd();
const SCANNED_DIRECTORIES = ['app', 'components', 'hooks', 'lib', 'test-support'];
const SOURCE_FILE_PATTERN = /\.tsx?$/;
const TEST_FILE_PATTERN = /\.test\.ts$/;
const BRAND_FILE = join(ROOT, 'lib', 'brand.ts');
const GLOBALS_CSS = readFileSync(join(ROOT, 'app', 'globals.css'), 'utf8');
const FONTS_SOURCE = readFileSync(join(ROOT, 'lib', 'fonts.ts'), 'utf8');

const listSourceFiles = (directory: string): string[] =>
  readdirSync(directory).flatMap(entry => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return listSourceFiles(path);
    const isSource = SOURCE_FILE_PATTERN.test(entry) && !TEST_FILE_PATTERN.test(entry);
    return isSource && path !== BRAND_FILE ? [path] : [];
  });

const sourceFiles = SCANNED_DIRECTORIES.flatMap(directory =>
  listSourceFiles(join(ROOT, directory)),
);

test('the brand colour is the Product Hunt orange', () => {
  assert.equal(PH_ORANGE, '#FF6154');
});

test('the tailwind theme defines the ph colour with the brand value', () => {
  assert.ok(GLOBALS_CSS.toLowerCase().includes(`--color-ph: ${PH_ORANGE.toLowerCase()}`));
});

test('no source file repeats the brand hex', () => {
  const offenders = sourceFiles.filter(path =>
    readFileSync(path, 'utf8').toLowerCase().includes(PH_ORANGE.toLowerCase()),
  );
  assert.deepEqual(offenders, []);
});

test('Sora loads through next/font only', () => {
  assert.ok(!GLOBALS_CSS.includes('fonts.googleapis.com'));
  assert.ok(FONTS_SOURCE.includes("variable: '--font-sora'"));
});

test('the sans font points at the Sora variable', () => {
  assert.ok(GLOBALS_CSS.includes('--font-sans: var(--font-sora)'));
  assert.ok(!GLOBALS_CSS.includes('geist'));
});
