import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { getComparison } from '@/app/actions/getComparison';
import {
  COMPARE_SIDES,
  getCompareRows,
  getYearPair,
  toHandle,
  type ComparePair,
  type CompareSide,
  type CompareStatRow,
} from '@/lib/compare';
import { loadAvatarDataUrl } from '@/lib/og-avatar';
import { SECONDARY_TEXT_OPACITY, getOgLabelStyle } from '@/lib/og-label-style';
import { getPersonaPillFontSize } from '@/lib/og-persona-pill';
import {
  type OgStyle,
  OG_COMPARE_COLUMN_STYLE,
  OG_COMPARE_STAT_BOX_STYLE,
  OG_FONT_STYLE,
} from '@/lib/og-styles';
import { getThemeColors, type ThemeColors } from '@/lib/persona-theme';
import { selectPersona, type Persona } from '@/lib/personas';

type TOpenGraphImageProps = {
  params: Promise<{ a: string; b: string }>;
};

type OgColumn = {
  side: CompareSide;
  handle: string;
  avatarDataUrl: string | null;
  persona: Persona;
};

export const alt = 'Product Hunt Wrapped comparison';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const BRAND_LABEL = 'PH WRAPPED.';
const SITE_NAME = 'Product Hunt Wrapped';
const VERSUS_LABEL = 'vs';
const AVATAR_SIZE = 72;
const PANEL_BORDER_PX = 4;
const PERSONA_PILL_FONT_SIZE = 36;
const PERSONA_PILL_LONG_NAME_FONT_SIZE = 28;
const STAT_BOX_COLOR = '#FFFFFF';

const REVALIDATE_CACHE_HEADERS = {
  'cache-control': 'public, max-age=0, must-revalidate',
};
const IMAGE_RESPONSE_OPTIONS = { ...size, headers: REVALIDATE_CACHE_HEADERS };
const SECONDARY_TEXT_STYLE = { opacity: SECONDARY_TEXT_OPACITY };
const BRAND_COLORS = getThemeColors(null);
const YEAR_STYLE = { ...OG_FONT_STYLE.pill, ...SECONDARY_TEXT_STYLE };
const VERSUS_STYLE = { ...OG_FONT_STYLE.brand, ...SECONDARY_TEXT_STYLE };
const STAT_VALUE_STYLE = OG_FONT_STYLE.title;
const HANDLE_STYLE = OG_FONT_STYLE.subtitle;

const getPageStyle = ({ tint, ink }: ThemeColors) => ({ backgroundColor: tint, color: ink });

const getFillStyle = ({ color, onColor }: ThemeColors) => ({
  backgroundColor: color,
  color: onColor,
});

const getPanelStyle = (colors: ThemeColors) => ({
  ...getPageStyle(colors),
  ...OG_COMPARE_COLUMN_STYLE,
  border: `${PANEL_BORDER_PX}px solid ${colors.color}`,
});

const getPersonaPillStyle = (colors: ThemeColors, name: string) => ({
  ...getFillStyle(colors),
  fontSize: getPersonaPillFontSize(name, PERSONA_PILL_FONT_SIZE, PERSONA_PILL_LONG_NAME_FONT_SIZE),
});

const getStatBoxStyle = (colors: ThemeColors, isWinner: boolean) => ({
  ...OG_COMPARE_STAT_BOX_STYLE,
  ...(isWinner ? getFillStyle(colors) : { backgroundColor: STAT_BOX_COLOR, color: colors.ink }),
});

const getStatLabelStyle = (isWinner: boolean) => ({
  ...OG_FONT_STYLE.caption,
  ...getOgLabelStyle(isWinner),
});

const getBrandPillStyle = (colors: ThemeColors, fontStyle: OgStyle) => ({
  ...getFillStyle(colors),
  ...fontStyle,
});

const renderSiteImage = () => (
  <div
    tw='flex h-full w-full flex-col items-center justify-center'
    style={getPageStyle(BRAND_COLORS)}
  >
    <div
      tw='flex rounded-full px-8 py-2'
      style={getBrandPillStyle(BRAND_COLORS, OG_FONT_STYLE.brand)}
    >
      {BRAND_LABEL}
    </div>
    <div tw='mt-6' style={OG_FONT_STYLE.siteName}>
      {SITE_NAME}
    </div>
  </div>
);

const renderColumn = ({ side, handle, avatarDataUrl, persona }: OgColumn, rows: CompareStatRow[]) => {
  const colors = getThemeColors(persona.key);
  return (
    <div
      key={side}
      tw='flex flex-col overflow-hidden p-6'
      style={getPanelStyle(colors)}
    >
      <div tw='flex items-center'>
        {avatarDataUrl && (
          <img
            src={avatarDataUrl}
            alt=''
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            tw='mr-5 rounded-full'
          />
        )}
        <div style={HANDLE_STYLE}>{handle}</div>
      </div>
      <div tw='mt-4 flex'>
        <div tw='flex rounded-full px-6 py-1' style={getPersonaPillStyle(colors, persona.name)}>
          {persona.name}
        </div>
      </div>
      <div tw='mt-5 flex flex-wrap'>
        {rows.map(row => (
          <div
            key={row.label}
            tw='mb-3 mr-3 flex flex-col px-5 py-2'
            style={getStatBoxStyle(colors, row.winner === side)}
          >
            <div style={STAT_VALUE_STYLE}>{row.values[side]}</div>
            <div tw='uppercase' style={getStatLabelStyle(row.winner === side)}>
              {row.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const renderCompareImage = (year: number, columns: OgColumn[], rows: CompareStatRow[]) => {
  const [leftColumn, rightColumn] = columns;
  return (
    <div
      tw='flex h-full w-full flex-col px-16 py-12'
      style={getPageStyle(BRAND_COLORS)}
    >
      <div tw='flex items-center justify-between'>
        <div
          tw='flex rounded-full px-6 py-2'
          style={getBrandPillStyle(BRAND_COLORS, OG_FONT_STYLE.pill)}
        >
          {BRAND_LABEL}
        </div>
        <div style={YEAR_STYLE}>{String(year)}</div>
      </div>
      <div tw='mt-6 flex flex-1 justify-between'>
        {renderColumn(leftColumn, rows)}
        <div tw='flex items-center' style={VERSUS_STYLE}>
          {VERSUS_LABEL}
        </div>
        {renderColumn(rightColumn, rows)}
      </div>
    </div>
  );
};

const OpenGraphImage = async ({ params }: TOpenGraphImageProps) => {
  await connection();
  const { a, b } = await params;
  const result = await getComparison(a, b);
  if (result.status !== 'ready') {
    return new ImageResponse(renderSiteImage(), IMAGE_RESPONSE_OPTIONS);
  }

  const [year] = result.sharedYears;
  const summaries = getYearPair(result.makers, year);
  if (summaries === null) {
    return new ImageResponse(renderSiteImage(), IMAGE_RESPONSE_OPTIONS);
  }

  const [leftAvatar, rightAvatar] = await Promise.all([
    loadAvatarDataUrl(result.makers.left.avatarUrl),
    loadAvatarDataUrl(result.makers.right.avatarUrl),
  ]);
  const avatarDataUrls: ComparePair<string | null> = { left: leftAvatar, right: rightAvatar };
  const columns = COMPARE_SIDES.map(side => ({
    side,
    handle: toHandle(result.usernames[side]),
    avatarDataUrl: avatarDataUrls[side],
    persona: selectPersona(summaries[side]),
  }));
  const rows = getCompareRows(summaries.left, summaries.right);

  return new ImageResponse(renderCompareImage(year, columns, rows), IMAGE_RESPONSE_OPTIONS);
};

export default OpenGraphImage;
