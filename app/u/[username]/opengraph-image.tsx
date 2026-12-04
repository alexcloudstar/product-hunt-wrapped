import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { getPublicProfile } from '@/lib/server/public-profile';
import { formatCount, formatRank } from '@/lib/format-count';
import { loadAvatarDataUrl } from '@/lib/og/og-avatar';
import {
  OG_CONTENT_TYPE,
  OG_IMAGE_RESPONSE_OPTIONS,
  OG_IMAGE_SIZE,
  OG_SECONDARY_TEXT_STYLE,
  OG_SITE_NAME,
  getOgPageStyle,
  getOgPersonaPillStyle,
  getOgTextPillStyle,
  renderOgSiteImage,
} from '@/lib/og/og-shared';
import {
  OG_BRAND_LABEL,
  OG_FONT_STYLE,
  OG_LARGE_RADIUS_STYLE,
  OG_WIDE_END_MARGIN_STYLE,
  OG_WIDE_PADDING_STYLE,
} from '@/lib/og/og-styles';
import { getThemeColors, type TThemeColors } from '@/lib/styles/persona-theme';
import { selectPersona } from '@/lib/personas';
import type { TPublicMaker } from '@/lib/public-profile';
import { STAT_LABELS } from '@/lib/copy/stat-labels';

type TOpenGraphImageProps = {
  params: Promise<{ username: string }>;
};

type TOgStat = { label: string; value: string };

export const alt = OG_SITE_NAME;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_CONTENT_TYPE;

const AVATAR_SIZE = 96;
const AVATAR_RING_PX = 6;
const PERSONA_PILL_SIZES = {
  fontSize: 76,
  longNameFontSize: 60,
  shapeStyle: OG_LARGE_RADIUS_STYLE,
};

const EYEBROW_STYLE = { ...OG_FONT_STYLE.eyebrow, ...OG_SECONDARY_TEXT_STYLE };
const STAT_LABEL_STYLE = { ...OG_FONT_STYLE.detail, ...OG_SECONDARY_TEXT_STYLE };

const getMakerPageStyle = (colors: TThemeColors) => ({
  ...getOgPageStyle(colors),
  ...OG_WIDE_PADDING_STYLE,
});

const getAvatarStyle = ({ color }: TThemeColors) => ({
  border: `${AVATAR_RING_PX}px solid ${color}`,
});

const renderMakerImage = (maker: TPublicMaker, avatarDataUrl: string | null) => {
  const [newestYear] = maker.years;
  const persona = selectPersona(newestYear);
  const colors = getThemeColors(persona.key);
  const stats: TOgStat[] = [
    { label: STAT_LABELS.launches, value: formatCount(newestYear.launches) },
    { label: STAT_LABELS.upvotes, value: formatCount(newestYear.upvotes) },
    { label: STAT_LABELS.bestDay, value: formatRank(newestYear.bestDailyRank) },
  ];

  return (
    <div tw='flex h-full w-full flex-col justify-between py-16' style={getMakerPageStyle(colors)}>
      <div tw='flex items-center justify-between'>
        <div tw='flex items-center'>
          {avatarDataUrl && (
            <img
              src={avatarDataUrl}
              alt=''
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              tw='mr-7 rounded-full'
              style={getAvatarStyle(colors)}
            />
          )}
          <div style={OG_FONT_STYLE.title}>{`@${maker.username}`}</div>
        </div>
        <div
          tw='flex rounded-full px-6 py-2'
          style={getOgTextPillStyle(colors, OG_FONT_STYLE.pill)}
        >
          {OG_BRAND_LABEL}
        </div>
      </div>
      <div tw='flex flex-col items-start'>
        <div tw='uppercase' style={EYEBROW_STYLE}>
          {`${newestYear.year} persona`}
        </div>
        <div
          tw='mt-4 flex px-10 py-3'
          style={getOgPersonaPillStyle(colors, persona.name, PERSONA_PILL_SIZES)}
        >
          {persona.name}
        </div>
      </div>
      <div tw='flex'>
        {stats.map(stat => (
          <div key={stat.label} tw='flex flex-col' style={OG_WIDE_END_MARGIN_STYLE}>
            <div style={OG_FONT_STYLE.stat}>{stat.value}</div>
            <div tw='uppercase' style={STAT_LABEL_STYLE}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const OpenGraphImage = async ({ params }: TOpenGraphImageProps) => {
  await connection();
  const { username } = await params;
  const result = await getPublicProfile(username);
  if (result.status === 'not_found') {
    return new ImageResponse(renderOgSiteImage(), OG_IMAGE_RESPONSE_OPTIONS);
  }

  const avatarDataUrl = await loadAvatarDataUrl(result.maker.avatarUrl);
  return new ImageResponse(
    renderMakerImage(result.maker, avatarDataUrl),
    OG_IMAGE_RESPONSE_OPTIONS,
  );
};

export default OpenGraphImage;
