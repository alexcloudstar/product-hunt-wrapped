import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { getPublicProfile } from '@/app/actions/getPublicProfile';
import { loadAvatarDataUrl } from '@/lib/og-avatar';
import { getPersonaPillFontSize } from '@/lib/og-persona-pill';
import {
  OG_FONT_STYLE,
  OG_LARGE_RADIUS_STYLE,
  OG_WIDE_END_MARGIN_STYLE,
  OG_WIDE_PADDING_STYLE,
} from '@/lib/og-styles';
import { getThemeColors, type ThemeColors } from '@/lib/persona-theme';
import { selectPersona } from '@/lib/personas';
import type { PublicMaker } from '@/lib/public-profile';

type TOpenGraphImageProps = {
  params: Promise<{ username: string }>;
};

type OgStat = { label: string; value: string };

export const alt = 'Product Hunt Wrapped';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const BRAND_LABEL = 'PH WRAPPED.';
const SITE_NAME = 'Product Hunt Wrapped';
const AVATAR_SIZE = 96;
const AVATAR_RING_PX = 6;
const SECONDARY_TEXT_OPACITY = 0.7;
const PERSONA_PILL_FONT_SIZE = 76;
const PERSONA_PILL_LONG_NAME_FONT_SIZE = 60;
const NO_VALUE_LABEL = '-';
const STAT_LABELS = {
  launches: 'Launches',
  upvotes: 'Upvotes',
  bestDay: 'Best day',
};

const REVALIDATE_CACHE_HEADERS = {
  'cache-control': 'public, max-age=0, must-revalidate',
};
const IMAGE_RESPONSE_OPTIONS = { ...size, headers: REVALIDATE_CACHE_HEADERS };
const SECONDARY_TEXT_STYLE = { opacity: SECONDARY_TEXT_OPACITY };
const EYEBROW_STYLE = { ...OG_FONT_STYLE.eyebrow, ...SECONDARY_TEXT_STYLE };
const STAT_LABEL_STYLE = { ...OG_FONT_STYLE.detail, ...SECONDARY_TEXT_STYLE };

const countFormatter = new Intl.NumberFormat('en-US');

const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

const getPageStyle = ({ tint, ink }: ThemeColors) => ({ backgroundColor: tint, color: ink });

const getMakerPageStyle = (colors: ThemeColors) => ({
  ...getPageStyle(colors),
  ...OG_WIDE_PADDING_STYLE,
});

const getFillStyle = ({ color, onColor }: ThemeColors) => ({
  backgroundColor: color,
  color: onColor,
});

const getPersonaPillStyle = (colors: ThemeColors, name: string) => ({
  ...getFillStyle(colors),
  ...OG_LARGE_RADIUS_STYLE,
  fontSize: getPersonaPillFontSize(name, PERSONA_PILL_FONT_SIZE, PERSONA_PILL_LONG_NAME_FONT_SIZE),
});

const getSiteBrandStyle = (colors: ThemeColors) => ({
  ...getFillStyle(colors),
  ...OG_FONT_STYLE.brand,
});

const getBrandPillStyle = (colors: ThemeColors) => ({
  ...getFillStyle(colors),
  ...OG_FONT_STYLE.pill,
});

const getAvatarStyle =({ color }: ThemeColors) => ({
  border: `${AVATAR_RING_PX}px solid ${color}`,
});

const renderSiteImage = () => {
  const colors = getThemeColors(null);
  return (
    <div
      tw='flex h-full w-full flex-col items-center justify-center'
      style={getPageStyle(colors)}
    >
      <div tw='flex rounded-full px-8 py-2' style={getSiteBrandStyle(colors)}>
        {BRAND_LABEL}
      </div>
      <div tw='mt-6' style={OG_FONT_STYLE.siteName}>
        {SITE_NAME}
      </div>
    </div>
  );
};

const renderMakerImage = (maker: PublicMaker, avatarDataUrl: string | null) => {
  const [newestYear] = maker.years;
  const persona = selectPersona(newestYear);
  const colors = getThemeColors(persona.key);
  const stats: OgStat[] = [
    { label: STAT_LABELS.launches, value: countFormatter.format(newestYear.launches) },
    { label: STAT_LABELS.upvotes, value: countFormatter.format(newestYear.upvotes) },
    { label: STAT_LABELS.bestDay, value: formatRank(newestYear.bestDailyRank) },
  ];

  return (
    <div
      tw='flex h-full w-full flex-col justify-between py-16'
      style={getMakerPageStyle(colors)}
    >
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
        <div tw='flex rounded-full px-6 py-2' style={getBrandPillStyle(colors)}>
          {BRAND_LABEL}
        </div>
      </div>
      <div tw='flex flex-col items-start'>
        <div tw='uppercase' style={EYEBROW_STYLE}>
          {`${newestYear.year} persona`}
        </div>
        <div
          tw='mt-4 flex px-10 py-3'
          style={getPersonaPillStyle(colors, persona.name)}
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
    return new ImageResponse(renderSiteImage(), IMAGE_RESPONSE_OPTIONS);
  }

  const avatarDataUrl = await loadAvatarDataUrl(result.maker.avatarUrl);
  return new ImageResponse(
    renderMakerImage(result.maker, avatarDataUrl),
    IMAGE_RESPONSE_OPTIONS,
  );
};

export default OpenGraphImage;
