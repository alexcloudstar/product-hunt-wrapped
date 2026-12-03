import { ImageResponse } from 'next/og';

import { PH_ORANGE } from '@/lib/brand';
import { SITE_IMAGE_ALT, SITE_IMAGE_SIZE, SITE_IMAGE_TAGLINE } from '@/lib/site-metadata';
import { WRAP_YEAR } from '@/lib/year';

export const alt = SITE_IMAGE_ALT;
export const size = SITE_IMAGE_SIZE;
export const contentType = 'image/png';

const ACCENT_STYLE = { color: PH_ORANGE };
const BRAND_LABEL = 'PH WRAPPED.';
const HEADLINE = 'Product Hunt Wrapped';

const OpenGraphImage = () =>
  new ImageResponse(
    (
      <div tw='flex h-full w-full flex-col justify-between bg-black px-[72px] py-[64px] text-white'>
        <div tw='text-[36px]' style={ACCENT_STYLE}>{BRAND_LABEL}</div>
        <div tw='flex flex-col'>
          <div tw='text-[84px]'>{HEADLINE}</div>
          <div tw='text-[180px] leading-none' style={ACCENT_STYLE}>{String(WRAP_YEAR)}</div>
        </div>
        <div tw='text-[36px] text-[#8c8c8c]'>{SITE_IMAGE_TAGLINE}</div>
      </div>
    ),
    size,
  );

export default OpenGraphImage;
