import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  MAIN_ACTION_WIDTH_CLASS,
  PROFILE_LAYOUT_CLASS,
  PROFILE_LINKS_CLASS,
  PROFILE_SIDEBAR_CLASS,
  STAT_GRID_CLASS,
} from './profile-ui';

const toClasses = (value: string): string[] => value.split(' ');

describe('profile layout classes', () => {
  it('caps the desktop profile at about 900px and centers it', () => {
    const classes = toClasses(PROFILE_LAYOUT_CLASS);
    assert.ok(classes.includes('mx-auto'));
    assert.ok(classes.includes('lg:max-w-4xl'));
  });

  it('keeps the sidebar links right under the identity instead of at the bottom', () => {
    assert.ok(!toClasses(PROFILE_SIDEBAR_CLASS).includes('lg:justify-between'));
  });

  it('groups footer links in one tight wrapped row', () => {
    const classes = toClasses(PROFILE_LINKS_CLASS);
    assert.ok(classes.includes('flex-wrap'));
    assert.ok(classes.includes('gap-x-4'));
    assert.ok(classes.includes('gap-y-1'));
  });

  it('packs stats in a content-sized row on wide cards', () => {
    const classes = toClasses(STAT_GRID_CLASS);
    assert.ok(classes.includes('grid-cols-3'));
    assert.ok(classes.includes('@xl:flex'));
  });

  it('stretches the main action on phones and sizes it to content on desktop', () => {
    const classes = toClasses(MAIN_ACTION_WIDTH_CLASS);
    assert.ok(classes.includes('w-full'));
    assert.ok(classes.includes('lg:w-auto'));
  });

  it('never uses the old 44px minimum height', () => {
    const all = [
      PROFILE_LAYOUT_CLASS,
      PROFILE_SIDEBAR_CLASS,
      PROFILE_LINKS_CLASS,
      STAT_GRID_CLASS,
      MAIN_ACTION_WIDTH_CLASS,
    ].flatMap(toClasses);
    assert.ok(!all.includes('min-h-11'));
  });
});
