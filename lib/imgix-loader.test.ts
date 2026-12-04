import { test } from 'node:test';
import assert from 'node:assert/strict';

import imgixLoader from './imgix-loader';

const AVATAR_URL =
  'https://ph-avatars.imgix.net/3514778/a.jpeg?auto=format&crop=faces&fit=crop&h=original&w=original';
const THUMBNAIL_URL = 'https://ph-files.imgix.net/abc/logo.png';
const BADGE_URL = 'https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1';
const LOCAL_URL = '/icon.png';
const REQUESTED_WIDTH = 96;

const loadParams = (src: string, width: number = REQUESTED_WIDTH): URLSearchParams =>
  new URL(imgixLoader({ src, width })).searchParams;

test('a Product Hunt avatar is resized to the requested width', () => {
  assert.equal(loadParams(AVATAR_URL).get('w'), String(REQUESTED_WIDTH));
});

test('every requested width gets its own URL so the srcset has real candidates', () => {
  assert.notEqual(
    imgixLoader({ src: AVATAR_URL, width: 48 }),
    imgixLoader({ src: AVATAR_URL, width: 96 }),
  );
});

test('the original height is dropped so the resize keeps the aspect ratio', () => {
  assert.equal(loadParams(AVATAR_URL).has('h'), false);
});

test('imgix picks the format and crops to fit', () => {
  for (const src of [AVATAR_URL, THUMBNAIL_URL]) {
    const params = loadParams(src);
    assert.ok(params.get('auto')?.split(',').includes('format'), src);
    assert.equal(params.get('fit'), 'crop', src);
  }
});

test('existing auto values are kept and format is not repeated', () => {
  const params = loadParams(`${THUMBNAIL_URL}?auto=compress,format`);
  assert.deepEqual(params.get('auto')?.split(','), ['compress', 'format']);
});

test('the host and path of the image are kept', () => {
  const url = new URL(imgixLoader({ src: THUMBNAIL_URL, width: REQUESTED_WIDTH }));
  assert.equal(url.origin, 'https://ph-files.imgix.net');
  assert.equal(url.pathname, '/abc/logo.png');
});

test('images from other hosts pass through untouched', () => {
  assert.equal(imgixLoader({ src: BADGE_URL, width: REQUESTED_WIDTH }), BADGE_URL);
  assert.equal(imgixLoader({ src: LOCAL_URL, width: REQUESTED_WIDTH }), LOCAL_URL);
});
