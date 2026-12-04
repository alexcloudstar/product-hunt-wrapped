import { BRAND_THEME, type TThemeColors } from '@/lib/styles/persona-theme';
import { SITE_IMAGE_SIZE } from '@/lib/site-metadata';

import { SECONDARY_TEXT_OPACITY } from './og-label-style';
import { getPersonaPillFontSize } from './og-persona-pill';
import { OG_BRAND_LABEL, OG_FONT_STYLE, type TOgStyle } from './og-styles';

type TOgPersonaPillSizes = {
  fontSize: number;
  longNameFontSize: number;
  shapeStyle?: TOgStyle;
};

export const OG_CDN_CACHE_SECONDS = 300;
export const OG_CDN_STALE_SECONDS = 300;

export const OG_IMAGE_SIZE = SITE_IMAGE_SIZE;
export const OG_CONTENT_TYPE = 'image/png';
export const OG_SITE_NAME = 'Product Hunt Wrapped';

export const OG_IMAGE_CACHE_CONTROL = `public, max-age=0, s-maxage=${OG_CDN_CACHE_SECONDS}, stale-while-revalidate=${OG_CDN_STALE_SECONDS}`;

export const OG_IMAGE_RESPONSE_OPTIONS = {
  ...OG_IMAGE_SIZE,
  headers: { 'cache-control': OG_IMAGE_CACHE_CONTROL },
};

export const OG_SECONDARY_TEXT_STYLE = { opacity: SECONDARY_TEXT_OPACITY };

export const getOgPageStyle = ({ tint, ink }: TThemeColors) => ({
  backgroundColor: tint,
  color: ink,
});

export const getOgFillStyle = ({ color, onColor }: TThemeColors) => ({
  backgroundColor: color,
  color: onColor,
});

export const getOgTextPillStyle = (colors: TThemeColors, fontStyle: TOgStyle) => ({
  ...getOgFillStyle(colors),
  ...fontStyle,
});

export const getOgPersonaPillStyle = (
  colors: TThemeColors,
  name: string,
  { fontSize, longNameFontSize, shapeStyle }: TOgPersonaPillSizes,
) => ({
  ...getOgFillStyle(colors),
  ...shapeStyle,
  fontSize: getPersonaPillFontSize(name, fontSize, longNameFontSize),
});

export const renderOgSiteImage = () => (
  <div
    tw='flex h-full w-full flex-col items-center justify-center'
    style={getOgPageStyle(BRAND_THEME)}
  >
    <div
      tw='flex rounded-full px-8 py-2'
      style={getOgTextPillStyle(BRAND_THEME, OG_FONT_STYLE.brand)}
    >
      {OG_BRAND_LABEL}
    </div>
    <div tw='mt-6' style={OG_FONT_STYLE.siteName}>
      {OG_SITE_NAME}
    </div>
  </div>
);
