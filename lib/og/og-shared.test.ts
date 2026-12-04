import { test } from 'node:test';
import assert from 'node:assert/strict';

import { isValidElement, type ReactElement, type ReactNode } from 'react';

import { BRAND_THEME } from '@/lib/styles/persona-theme';
import { SITE_IMAGE_SIZE } from '@/lib/site-metadata';

import { SECONDARY_TEXT_OPACITY } from './og-label-style';
import { PERSONA_PILL_LONG_NAME_LENGTH } from './og-persona-pill';
import {
  OG_CDN_CACHE_SECONDS,
  OG_CDN_STALE_SECONDS,
  OG_CONTENT_TYPE,
  OG_IMAGE_CACHE_CONTROL,
  OG_IMAGE_RESPONSE_OPTIONS,
  OG_IMAGE_SIZE,
  OG_SECONDARY_TEXT_STYLE,
  OG_SITE_NAME,
  getOgFillStyle,
  getOgPageStyle,
  getOgPersonaPillStyle,
  getOgTextPillStyle,
  renderOgSiteImage,
} from './og-shared';
import { OG_BRAND_LABEL, OG_FONT_STYLE, OG_LARGE_RADIUS_STYLE } from './og-styles';

const PILL_SIZES = { fontSize: 76, longNameFontSize: 60 };
const SHORT_NAME = 'x'.repeat(PERSONA_PILL_LONG_NAME_LENGTH);
const LONG_NAME = 'x'.repeat(PERSONA_PILL_LONG_NAME_LENGTH + 1);
const PRIVACY_WINDOW_SECONDS = 600;

type TElementProps = { children?: ReactNode; style?: object };

const collectText = (node: ReactNode): string[] => {
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(collectText);
  if (isValidElement<TElementProps>(node)) return collectText(node.props.children);
  return [];
};

test('share images use the same size as the site metadata image', () => {
  assert.equal(OG_IMAGE_SIZE, SITE_IMAGE_SIZE);
  assert.equal(OG_CONTENT_TYPE, 'image/png');
});

test('the site name is the full product name', () => {
  assert.equal(OG_SITE_NAME, 'Product Hunt Wrapped');
});

test('image responses keep the card size and send the CDN cache header', () => {
  const { headers, ...size } = OG_IMAGE_RESPONSE_OPTIONS;
  assert.deepEqual(size, SITE_IMAGE_SIZE);
  assert.equal(headers['cache-control'], OG_IMAGE_CACHE_CONTROL);
});

test('a removed profile drops out of the CDN within ten minutes', () => {
  assert.equal(OG_CDN_CACHE_SECONDS, 300);
  assert.equal(OG_CDN_STALE_SECONDS, 300);
  assert.equal(
    OG_IMAGE_CACHE_CONTROL,
    'public, max-age=0, s-maxage=300, stale-while-revalidate=300',
  );
  assert.ok(OG_CDN_CACHE_SECONDS + OG_CDN_STALE_SECONDS <= PRIVACY_WINDOW_SECONDS);
});

test('secondary text reuses the single label opacity', () => {
  assert.deepEqual(OG_SECONDARY_TEXT_STYLE, { opacity: SECONDARY_TEXT_OPACITY });
});

test('page and fill styles map theme colors to background and text', () => {
  assert.deepEqual(getOgPageStyle(BRAND_THEME), {
    backgroundColor: BRAND_THEME.tint,
    color: BRAND_THEME.ink,
  });
  assert.deepEqual(getOgFillStyle(BRAND_THEME), {
    backgroundColor: BRAND_THEME.color,
    color: BRAND_THEME.onColor,
  });
});

test('text pills combine the fill with a font style', () => {
  assert.deepEqual(getOgTextPillStyle(BRAND_THEME, OG_FONT_STYLE.pill), {
    ...getOgFillStyle(BRAND_THEME),
    ...OG_FONT_STYLE.pill,
  });
});

test('persona pills shrink the font only for long names', () => {
  assert.equal(getOgPersonaPillStyle(BRAND_THEME, SHORT_NAME, PILL_SIZES).fontSize, 76);
  assert.equal(getOgPersonaPillStyle(BRAND_THEME, LONG_NAME, PILL_SIZES).fontSize, 60);
});

test('persona pills keep an optional shape between fill and font size', () => {
  const style = getOgPersonaPillStyle(BRAND_THEME, SHORT_NAME, {
    ...PILL_SIZES,
    shapeStyle: OG_LARGE_RADIUS_STYLE,
  });
  assert.deepEqual(Object.keys(style), ['backgroundColor', 'color', 'borderRadius', 'fontSize']);
  assert.deepEqual(style, {
    ...getOgFillStyle(BRAND_THEME),
    ...OG_LARGE_RADIUS_STYLE,
    fontSize: PILL_SIZES.fontSize,
  });
});

test('the site fallback image shows the brand pill and site name on brand colors', () => {
  const image: ReactElement<TElementProps> = renderOgSiteImage();
  assert.deepEqual(collectText(image), [OG_BRAND_LABEL, OG_SITE_NAME]);
  assert.deepEqual(image.props.style, getOgPageStyle(BRAND_THEME));
});
