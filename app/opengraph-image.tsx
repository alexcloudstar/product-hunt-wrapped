import { ImageResponse } from 'next/og';

import { PH_ORANGE } from '@/lib/brand';
import { OG_FONT_STYLE, OG_MUTED_TEXT_COLOR, OG_WIDE_PADDING_STYLE } from '@/lib/og-styles';
import { SITE_IMAGE_ALT, SITE_IMAGE_SIZE, SITE_IMAGE_TAGLINE } from '@/lib/site-metadata';
import { WRAP_YEAR } from '@/lib/year';

export const alt = SITE_IMAGE_ALT;
export const size = SITE_IMAGE_SIZE;
export const contentType = 'image/png';

const ACCENT_STYLE = { color: PH_ORANGE };
const BRAND_LABEL_STYLE = { ...OG_FONT_STYLE.subtitle, ...ACCENT_STYLE };
const HEADLINE_STYLE = OG_FONT_STYLE.headline;
const YEAR_STYLE = { ...OG_FONT_STYLE.year, ...ACCENT_STYLE };
const TAGLINE_STYLE = { ...OG_FONT_STYLE.subtitle, color: OG_MUTED_TEXT_COLOR };
const BRAND_LABEL = 'PH WRAPPED.';
const HEADLINE = 'Product Hunt Wrapped';

const OpenGraphImage = () =>
  new ImageResponse(
    (
      <div
        tw='flex h-full w-full flex-col justify-between bg-black py-16 text-white'
        style={OG_WIDE_PADDING_STYLE}
      >
        <div style={BRAND_LABEL_STYLE}>{BRAND_LABEL}</div>
        <div tw='flex flex-col'>
          <div style={HEADLINE_STYLE}>{HEADLINE}</div>
          <div style={YEAR_STYLE}>{String(WRAP_YEAR)}</div>
        </div>
        <div style={TAGLINE_STYLE}>{SITE_IMAGE_TAGLINE}</div>
      </div>
    ),
    size,
  );

export default OpenGraphImage;
