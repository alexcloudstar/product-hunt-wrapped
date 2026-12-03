import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PROFILE_LOADED_TEXT,
  PROFILE_LOADING_TEXT,
  getProfileStatusText,
} from './profile-status';

test('announces loading while the profile loads', () => {
  assert.equal(getProfileStatusText({ status: 'loading' }), PROFILE_LOADING_TEXT);
});

test('announces loaded when the profile is ready', () => {
  assert.equal(getProfileStatusText({ status: 'ready' }), PROFILE_LOADED_TEXT);
});

test('loading and loaded announcements differ so the change is read out', () => {
  assert.notEqual(PROFILE_LOADING_TEXT, PROFILE_LOADED_TEXT);
});

test('stays silent on failure because the alert carries the message', () => {
  assert.equal(
    getProfileStatusText({ status: 'failed', message: 'Product Hunt is busy.' }),
    ''
  );
});
