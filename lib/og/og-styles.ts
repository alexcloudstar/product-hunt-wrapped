import { WRAP_YEAR } from '@/lib/year';

export type TOgStyle = Record<string, number | string>;

export const OG_BRAND_LABEL = `Wrapped ${WRAP_YEAR}`;
export const OG_BRAND_INITIAL = 'W';

const WIDER_TRACKING = '0.05em';
const WIDEST_TRACKING = '0.1em';
const WIDE_PADDING_PX = 72;
const LARGE_RADIUS_PX = 32;
const COMPARE_COLUMN_WIDTH_PX = 490;
const COMPARE_STAT_BOX_WIDTH_PX = 200;
const COMPARE_STAT_BOX_RADIUS_PX = 20;

export const OG_FONT_STYLE = {
  caption: { fontSize: 18, letterSpacing: WIDER_TRACKING },
  detail: { fontSize: 20, letterSpacing: WIDER_TRACKING },
  eyebrow: { fontSize: 22, letterSpacing: WIDEST_TRACKING },
  pill: { fontSize: 28 },
  subtitle: { fontSize: 36 },
  brand: { fontSize: 40 },
  title: { fontSize: 44 },
  stat: { fontSize: 60 },
  siteName: { fontSize: 80 },
  headline: { fontSize: 84 },
  year: { fontSize: 180, lineHeight: 1 },
} satisfies Record<string, TOgStyle>;

export const OG_WIDE_PADDING_STYLE = {
  paddingLeft: WIDE_PADDING_PX,
  paddingRight: WIDE_PADDING_PX,
} satisfies TOgStyle;

export const OG_WIDE_END_MARGIN_STYLE = { marginRight: WIDE_PADDING_PX } satisfies TOgStyle;

export const OG_LARGE_RADIUS_STYLE = { borderRadius: LARGE_RADIUS_PX } satisfies TOgStyle;

export const OG_COMPARE_COLUMN_STYLE = {
  width: COMPARE_COLUMN_WIDTH_PX,
  ...OG_LARGE_RADIUS_STYLE,
} satisfies TOgStyle;

export const OG_COMPARE_STAT_BOX_STYLE = {
  width: COMPARE_STAT_BOX_WIDTH_PX,
  borderRadius: COMPARE_STAT_BOX_RADIUS_PX,
} satisfies TOgStyle;
