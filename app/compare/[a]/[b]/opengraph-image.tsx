import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { getComparison } from '@/lib/server/comparison';
import {
  COMPARE_SIDES,
  getCompareRows,
  getYearPair,
  toHandle,
  type TComparePair,
  type TCompareSide,
  type TCompareStatRow,
} from '@/lib/compare';
import { loadAvatarDataUrl } from '@/lib/og/og-avatar';
import { getOgLabelStyle } from '@/lib/og/og-label-style';
import {
  OG_CONTENT_TYPE,
  OG_IMAGE_RESPONSE_OPTIONS,
  OG_IMAGE_SIZE,
  OG_SECONDARY_TEXT_STYLE,
  OG_SITE_NAME,
  getOgFillStyle,
  getOgPageStyle,
  getOgPersonaPillStyle,
  getOgTextPillStyle,
  renderOgSiteImage,
} from '@/lib/og/og-shared';
import {
  OG_BRAND_LABEL,
  OG_COMPARE_COLUMN_STYLE,
  OG_COMPARE_STAT_BOX_STYLE,
  OG_FONT_STYLE,
} from '@/lib/og/og-styles';
import { BRAND_THEME, getThemeColors, type TThemeColors } from '@/lib/styles/persona-theme';
import { selectPersona, type TPersona } from '@/lib/personas';

type TOpenGraphImageProps = {
  params: Promise<{ a: string; b: string }>;
};

type TOgColumn = {
  side: TCompareSide;
  handle: string;
  avatarDataUrl: string | null;
  persona: TPersona;
};

export const alt = `${OG_SITE_NAME} comparison`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;

const VERSUS_LABEL = 'vs';
const AVATAR_SIZE = 72;
const PANEL_BORDER_PX = 4;
const PERSONA_PILL_SIZES = { fontSize: 36, longNameFontSize: 28 };
const STAT_BOX_COLOR = '#FFFFFF';

const YEAR_STYLE = { ...OG_FONT_STYLE.pill, ...OG_SECONDARY_TEXT_STYLE };
const VERSUS_STYLE = { ...OG_FONT_STYLE.brand, ...OG_SECONDARY_TEXT_STYLE };
const STAT_VALUE_STYLE = OG_FONT_STYLE.title;
const HANDLE_STYLE = OG_FONT_STYLE.subtitle;

const getPanelStyle = (colors: TThemeColors) => ({
  ...getOgPageStyle(colors),
  ...OG_COMPARE_COLUMN_STYLE,
  border: `${PANEL_BORDER_PX}px solid ${colors.color}`,
});

const getStatBoxStyle = (colors: TThemeColors, isWinner: boolean) => ({
  ...OG_COMPARE_STAT_BOX_STYLE,
  ...(isWinner ? getOgFillStyle(colors) : { backgroundColor: STAT_BOX_COLOR, color: colors.ink }),
});

const getStatLabelStyle = (isWinner: boolean) => ({
  ...OG_FONT_STYLE.caption,
  ...getOgLabelStyle(isWinner),
});

const renderColumn = (
  { side, handle, avatarDataUrl, persona }: TOgColumn,
  rows: TCompareStatRow[],
) => {
  const colors = getThemeColors(persona.key);
  return (
    <div key={side} tw='flex flex-col overflow-hidden p-6' style={getPanelStyle(colors)}>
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
        <div
          tw='flex rounded-full px-6 py-1'
          style={getOgPersonaPillStyle(colors, persona.name, PERSONA_PILL_SIZES)}
        >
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

const renderCompareImage = (year: number, columns: TOgColumn[], rows: TCompareStatRow[]) => {
  const [leftColumn, rightColumn] = columns;
  return (
    <div tw='flex h-full w-full flex-col px-16 py-12' style={getOgPageStyle(BRAND_THEME)}>
      <div tw='flex items-center justify-between'>
        <div
          tw='flex rounded-full px-6 py-2'
          style={getOgTextPillStyle(BRAND_THEME, OG_FONT_STYLE.pill)}
        >
          {OG_BRAND_LABEL}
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
    return new ImageResponse(renderOgSiteImage(), OG_IMAGE_RESPONSE_OPTIONS);
  }

  const [year] = result.sharedYears;
  const summaries = getYearPair(result.makers, year);
  if (summaries === null) {
    return new ImageResponse(renderOgSiteImage(), OG_IMAGE_RESPONSE_OPTIONS);
  }

  const [leftAvatar, rightAvatar] = await Promise.all([
    loadAvatarDataUrl(result.makers.left.avatarUrl),
    loadAvatarDataUrl(result.makers.right.avatarUrl),
  ]);
  const avatarDataUrls: TComparePair<string | null> = { left: leftAvatar, right: rightAvatar };
  const columns = COMPARE_SIDES.map(side => ({
    side,
    handle: toHandle(result.usernames[side]),
    avatarDataUrl: avatarDataUrls[side],
    persona: selectPersona(summaries[side]),
  }));
  const rows = getCompareRows(summaries.left, summaries.right);

  return new ImageResponse(renderCompareImage(year, columns, rows), OG_IMAGE_RESPONSE_OPTIONS);
};

export default OpenGraphImage;
