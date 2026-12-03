import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { getPublicProfile } from '@/app/actions/getPublicProfile';
import { loadAvatarDataUrl } from '@/lib/og-avatar';
import { getPersonaPillFontSize } from '@/lib/og-persona-pill';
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

const countFormatter = new Intl.NumberFormat('en-US');

const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

const getPageStyle = ({ tint, ink }: ThemeColors) => ({ backgroundColor: tint, color: ink });

const getFillStyle = ({ color, onColor }: ThemeColors) => ({
  backgroundColor: color,
  color: onColor,
});

const getPersonaPillStyle = (colors: ThemeColors, name: string) => ({
  ...getFillStyle(colors),
  fontSize: getPersonaPillFontSize(name, PERSONA_PILL_FONT_SIZE, PERSONA_PILL_LONG_NAME_FONT_SIZE),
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
      <div tw='flex rounded-full px-8 py-2 text-[40px]' style={getFillStyle(colors)}>
        {BRAND_LABEL}
      </div>
      <div tw='mt-6 text-[80px]'>{SITE_NAME}</div>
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
      tw='flex h-full w-full flex-col justify-between px-[72px] py-[64px]'
      style={getPageStyle(colors)}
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
          <div tw='text-[44px]'>{`@${maker.username}`}</div>
        </div>
        <div tw='flex rounded-full px-6 py-2 text-[28px]' style={getFillStyle(colors)}>
          {BRAND_LABEL}
        </div>
      </div>
      <div tw='flex flex-col items-start'>
        <div tw='text-[22px] uppercase tracking-widest' style={SECONDARY_TEXT_STYLE}>
          {`${newestYear.year} persona`}
        </div>
        <div
          tw='mt-4 flex rounded-[32px] px-10 py-3'
          style={getPersonaPillStyle(colors, persona.name)}
        >
          {persona.name}
        </div>
      </div>
      <div tw='flex'>
        {stats.map(stat => (
          <div key={stat.label} tw='mr-[72px] flex flex-col'>
            <div tw='text-[60px]'>{stat.value}</div>
            <div tw='text-[20px] uppercase tracking-wider' style={SECONDARY_TEXT_STYLE}>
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
