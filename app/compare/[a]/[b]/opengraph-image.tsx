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

const getPageStyle = ({ tint, ink }: ThemeColors) => ({ backgroundColor: tint, color: ink });

const getFillStyle = ({ color, onColor }: ThemeColors) => ({
  backgroundColor: color,
  color: onColor,
});

const getPanelStyle = (colors: ThemeColors) => ({
  ...getPageStyle(colors),
  border: `${PANEL_BORDER_PX}px solid ${colors.color}`,
});

const getPersonaPillStyle = (colors: ThemeColors, name: string) => ({
  ...getFillStyle(colors),
  fontSize: getPersonaPillFontSize(name, PERSONA_PILL_FONT_SIZE, PERSONA_PILL_LONG_NAME_FONT_SIZE),
});

const getStatBoxStyle =(colors: ThemeColors, isWinner: boolean) =>
  isWinner ? getFillStyle(colors) : { backgroundColor: STAT_BOX_COLOR, color: colors.ink };

const renderSiteImage = () => (
  <div
    tw='flex h-full w-full flex-col items-center justify-center'
    style={getPageStyle(BRAND_COLORS)}
  >
    <div tw='flex rounded-full px-8 py-2 text-[40px]' style={getFillStyle(BRAND_COLORS)}>
      {BRAND_LABEL}
    </div>
    <div tw='mt-6 text-[80px]'>{SITE_NAME}</div>
  </div>
);

const renderColumn = ({ side, handle, avatarDataUrl, persona }: OgColumn, rows: CompareStatRow[]) => {
  const colors = getThemeColors(persona.key);
  return (
    <div
      key={side}
      tw='flex w-[490px] flex-col overflow-hidden rounded-[32px] p-[24px]'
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
        <div tw='text-[36px]'>{handle}</div>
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
            tw='mb-3 mr-3 flex w-[200px] flex-col rounded-[20px] px-5 py-2'
            style={getStatBoxStyle(colors, row.winner === side)}
          >
            <div tw='text-[44px]'>{row.values[side]}</div>
            <div tw='text-[18px] uppercase tracking-wider' style={getOgLabelStyle(row.winner === side)}>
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
      tw='flex h-full w-full flex-col px-[64px] py-[48px]'
      style={getPageStyle(BRAND_COLORS)}
    >
      <div tw='flex items-center justify-between'>
        <div tw='flex rounded-full px-6 py-2 text-[28px]' style={getFillStyle(BRAND_COLORS)}>
          {BRAND_LABEL}
        </div>
        <div tw='text-[28px]' style={SECONDARY_TEXT_STYLE}>{String(year)}</div>
      </div>
      <div tw='mt-6 flex flex-1 justify-between'>
        {renderColumn(leftColumn, rows)}
        <div tw='flex items-center text-[40px]' style={SECONDARY_TEXT_STYLE}>{VERSUS_LABEL}</div>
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
