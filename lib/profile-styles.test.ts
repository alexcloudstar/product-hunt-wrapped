import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { findLegacyClasses } from './legacy-classes';
import * as profileStyles from './profile-styles';
import {
  AVATAR_IMAGE_CLASS,
  AVATAR_PLACEHOLDER_CLASS,
  ERROR_TEXT_CLASS,
  PERSONA_RING_CLASS,
  PROFILE_PAGE_CLASS,
  SECONDARY_TEXT_CLASS,
} from './profile-styles';

const ROOT = process.cwd();
const RESTYLED_FILES = [
  'components/FinalCard.tsx',
  'components/ShareCard.tsx',
  'components/ShareActions.tsx',
  'components/ShareIntentLinks.tsx',
  'components/ShareStatus.tsx',
  'components/ManualCopyField.tsx',
  'components/CompareWithFriend.tsx',
  'components/ProfileScreen.tsx',
  'components/ProfileIdentity.tsx',
  'components/ProfileSkeleton.tsx',
  'components/ProfileStatusRegion.tsx',
  'components/AccountActions.tsx',
  'components/YearsPanel.tsx',
  'components/YearCard.tsx',
  'components/YearTabs.tsx',
  'components/LaunchList.tsx',
  'components/PublicProfile.tsx',
  'components/PublicShareActions.tsx',
  'components/CompareShell.tsx',
  'components/CompareView.tsx',
  'components/CompareMakerCard.tsx',
  'components/CompareNotReady.tsx',
  'app/u/[username]/page.tsx',
  'app/u/[username]/not-found.tsx',
  'app/compare/[a]/[b]/page.tsx',
];

const toClasses = (value: string): string[] => value.split(' ');

for (const file of RESTYLED_FILES) {
  test(`${file} carries no legacy dark-theme class`, () => {
    const source = readFileSync(join(ROOT, file), 'utf8');
    assert.deepEqual(findLegacyClasses(source), []);
  });
}

test('no shared profile style carries a legacy dark-theme class', () => {
  const styles: string[] = Object.values(profileStyles);
  assert.ok(styles.length > 0);
  for (const style of styles) {
    assert.equal(typeof style, 'string');
    assert.deepEqual(findLegacyClasses(style), [], style);
  }
});

test('a profile page paints its own persona tint and ink so its colour scope is complete', () => {
  const classes = toClasses(PROFILE_PAGE_CLASS);
  assert.ok(classes.includes('bg-persona-tint'));
  assert.ok(classes.includes('text-persona-ink'));
  assert.ok(classes.includes('min-h-dvh'));
});

test('secondary text uses the persona ink at readable strength', () => {
  assert.ok(toClasses(SECONDARY_TEXT_CLASS).includes('text-persona-ink/70'));
});

test('a missing avatar is a visible persona-coloured circle on the tinted page', () => {
  const classes = toClasses(AVATAR_PLACEHOLDER_CLASS);
  assert.ok(classes.includes('rounded-full'));
  assert.ok(classes.some((value) => value.startsWith('bg-persona')));
  assert.ok(!classes.includes('bg-persona-tint'));
});

test('error text uses a red dark enough to read on a light page', () => {
  const classes = toClasses(ERROR_TEXT_CLASS);
  assert.ok(classes.includes('text-red-700'));
  assert.ok(!classes.includes('text-red-500'));
});

test('the winner and current-year ring uses the persona ink so it reads at 3:1', () => {
  const classes = toClasses(PERSONA_RING_CLASS);
  assert.ok(classes.includes('ring-2'));
  assert.ok(classes.includes('ring-persona-ink'));
  assert.ok(!classes.includes('ring-persona'));
});

test('an avatar photo is cropped to fill its circle instead of stretched', () => {
  const classes = toClasses(AVATAR_IMAGE_CLASS);
  assert.ok(classes.includes('rounded-full'));
  assert.ok(classes.includes('object-cover'));
});
