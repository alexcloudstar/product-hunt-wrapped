import { ImageResponse } from 'next/og';

import {
  OG_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  OG_SECONDARY_TEXT_STYLE,
  OG_SITE_NAME,
  getOgFillStyle,
  getOgPageStyle,
} from '@/lib/og/og-shared';
import {
  OG_BRAND_INITIAL,
  OG_BRAND_LABEL,
  OG_FONT_STYLE,
  OG_LARGE_RADIUS_STYLE,
  OG_WIDE_PADDING_STYLE,
} from '@/lib/og/og-styles';
import { BRAND_THEME } from '@/lib/styles/persona-theme';
import { SITE_IMAGE_ALT, SITE_IMAGE_TAGLINE } from '@/lib/site-metadata';
import { WRAP_YEAR } from '@/lib/year';

export const alt = SITE_IMAGE_ALT;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;

const BRAND_FILL_STYLE = getOgFillStyle(BRAND_THEME);
const PAGE_STYLE = { ...getOgPageStyle(BRAND_THEME), ...OG_WIDE_PADDING_STYLE };
const MARK_INITIAL_STYLE = { ...BRAND_FILL_STYLE, ...OG_FONT_STYLE.title };
const MARK_LABEL_STYLE = OG_FONT_STYLE.brand;
const HEADLINE_STYLE = OG_FONT_STYLE.headline;
const YEAR_STYLE = { ...BRAND_FILL_STYLE, ...OG_LARGE_RADIUS_STYLE, ...OG_FONT_STYLE.year };
const TAGLINE_STYLE = { ...OG_FONT_STYLE.subtitle, ...OG_SECONDARY_TEXT_STYLE };

const OpenGraphImage = () =>
  new ImageResponse(
    <div tw='flex h-full w-full flex-col justify-between py-16' style={PAGE_STYLE}>
      <div tw='flex items-center'>
        <div tw='flex h-14 w-14 items-center justify-center rounded-2xl' style={MARK_INITIAL_STYLE}>
          {OG_BRAND_INITIAL}
        </div>
        <div tw='ml-4' style={MARK_LABEL_STYLE}>
          {OG_BRAND_LABEL}
        </div>
      </div>
      <div tw='flex flex-col items-start'>
        <div style={HEADLINE_STYLE}>{OG_SITE_NAME}</div>
        <div tw='mt-4 flex px-10 py-2' style={YEAR_STYLE}>
          {String(WRAP_YEAR)}
        </div>
      </div>
      <div style={TAGLINE_STYLE}>{SITE_IMAGE_TAGLINE}</div>
    </div>,
    size,
  );

export default OpenGraphImage;
