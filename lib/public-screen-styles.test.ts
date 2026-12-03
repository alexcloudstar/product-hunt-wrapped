import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { findLegacyClasses } from './legacy-classes';
import * as publicScreenStyles from './public-screen-styles';
import {
  ACCENT_HIGHLIGHT_CLASS,
  AFFILIATION_NOTE,
  PUBLIC_SCREEN_CLASS,
} from './public-screen-styles';

const ROOT = process.cwd();
const SOURCE_FILE_PATTERN = /\.tsx?$/;
const LANE_FILES = [
  'lib/leaderboard-styles.ts',
  'lib/public-screen-styles.ts',
  'components/SignIn.tsx',
  'components/UserMarquee.tsx',
  'components/LoadingScreen.tsx',
  'components/Leaderboard.tsx',
  'components/LeaderboardRow.tsx',
  'components/LeaderboardFilters.tsx',
  'app/page.tsx',
  'app/layout.tsx',
  'app/roadmap/page.tsx',
  'app/roadmap/Roadmap.tsx',
  'app/roadmap/RoadmapNotice.tsx',
  'app/ErrorView.tsx',
  'app/error.tsx',
  'app/global-error.tsx',
];
const LANE_DIRECTORIES = ['app/leaderboard'];

const toClasses = (value: string): string[] => value.split(' ');

const listSourceFiles = (directory: string): string[] =>
  readdirSync(join(ROOT, directory)).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(join(ROOT, path)).isDirectory()) return listSourceFiles(path);
    return SOURCE_FILE_PATTERN.test(entry) ? [path] : [];
  });

const laneFiles = [...LANE_FILES, ...LANE_DIRECTORIES.flatMap(listSourceFiles)];

test('the scan covers every leaderboard route file', () => {
  assert.ok(laneFiles.includes(join('app/leaderboard', 'page.tsx')));
  assert.ok(laneFiles.includes(join('app/leaderboard', '[year]', 'page.tsx')));
});

for (const file of laneFiles) {
  test(`${file} has no legacy dark classes`, () => {
    const source = readFileSync(join(ROOT, file), 'utf8');
    assert.deepEqual(findLegacyClasses(source), []);
  });
}

test('public screens sit on the warm tint with ink text', () => {
  const classes = toClasses(PUBLIC_SCREEN_CLASS);
  assert.ok(classes.includes('min-h-dvh'));
  assert.ok(classes.includes('bg-persona-tint'));
  assert.ok(classes.includes('text-persona-ink'));
});

test('accent words sit on fixed orange with the readable brand ink', () => {
  const classes = toClasses(ACCENT_HIGHLIGHT_CLASS);
  assert.ok(classes.includes('bg-ph'));
  assert.ok(classes.includes('text-ph-ink'));
  assert.ok(!classes.includes('text-ph'));
});

test('the affiliation note keeps its wording', () => {
  assert.equal(AFFILIATION_NOTE, 'Not affiliated with Product Hunt');
});

test('no public screen style export carries a legacy dark class', () => {
  const styles = Object.values(publicScreenStyles).filter(
    (value): value is string => typeof value === 'string',
  );
  assert.ok(styles.length > 0);
  for (const style of styles) {
    assert.deepEqual(findLegacyClasses(style), [], style);
  }
});
