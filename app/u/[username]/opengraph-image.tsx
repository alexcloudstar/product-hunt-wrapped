import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { getPublicProfile } from '@/app/actions/getPublicProfile';
import { PH_ORANGE } from '@/lib/brand';
import {
  isAllowedAvatarUrl,
  isDeclaredAvatarSizeAllowed,
  readAvatarBytes,
} from '@/lib/og-avatar';
import { selectPersona } from '@/lib/personas';
import type { PublicMaker } from '@/lib/public-profile';
import { releaseResponseBody } from '@/lib/response-body';

type TOpenGraphImageProps = {
  params: Promise<{ username: string }>;
};

type OgStat = { label: string; value: string };

export const alt = 'Product Hunt Wrapped';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const ACCENT_STYLE = { color: PH_ORANGE };
const BRAND_LABEL = 'PH WRAPPED.';
const SITE_NAME = 'Product Hunt Wrapped';
const AVATAR_SIZE = 96;
const AVATAR_TIMEOUT_MS = 3000;
const SUPPORTED_AVATAR_TYPES = ['image/png', 'image/jpeg'];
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

const countFormatter = new Intl.NumberFormat('en-US');

const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

const loadAvatarDataUrl = async (avatarUrl: string | null): Promise<string | null> => {
  if (!isAllowedAvatarUrl(avatarUrl)) return null;
  try {
    const response = await fetch(avatarUrl, {
      redirect: 'error',
      signal: AbortSignal.timeout(AVATAR_TIMEOUT_MS),
    });
    const mimeType = response.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
    const isUsableAvatar =
      response.ok &&
      SUPPORTED_AVATAR_TYPES.includes(mimeType) &&
      isDeclaredAvatarSizeAllowed(response.headers.get('content-length'));
    if (!isUsableAvatar) {
      await releaseResponseBody(response);
      return null;
    }
    const bytes = await readAvatarBytes(response);
    if (bytes === null) return null;
    return `data:${mimeType};base64,${Buffer.from(bytes).toString('base64')}`;
  } catch (error) {
    console.error('Failed to load OG avatar', error);
    return null;
  }
};

const renderSiteImage = () => (
  <div tw='flex h-full w-full flex-col items-center justify-center bg-black text-white'>
    <div tw='text-[40px]' style={ACCENT_STYLE}>{BRAND_LABEL}</div>
    <div tw='mt-6 text-[80px]'>{SITE_NAME}</div>
  </div>
);

const renderMakerImage = (maker: PublicMaker, avatarDataUrl: string | null) => {
  const [newestYear] = maker.years;
  const persona = selectPersona(newestYear);
  const stats: OgStat[] = [
    { label: STAT_LABELS.launches, value: countFormatter.format(newestYear.launches) },
    { label: STAT_LABELS.upvotes, value: countFormatter.format(newestYear.upvotes) },
    { label: STAT_LABELS.bestDay, value: formatRank(newestYear.bestDailyRank) },
  ];

  return (
    <div tw='flex h-full w-full flex-col justify-between bg-black px-[72px] py-[64px] text-white'>
      <div tw='flex items-center justify-between'>
        <div tw='flex items-center'>
          {avatarDataUrl && (
            <img
              src={avatarDataUrl}
              alt=''
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              tw='mr-7 rounded-full'
            />
          )}
          <div tw='text-[44px]'>{`@${maker.username}`}</div>
        </div>
        <div tw='text-[32px]' style={ACCENT_STYLE}>{BRAND_LABEL}</div>
      </div>
      <div tw='flex flex-col'>
        <div tw='text-[22px] uppercase tracking-widest text-[#808080]'>
          {`${newestYear.year} persona`}
        </div>
        <div tw='mt-4 text-[76px]' style={ACCENT_STYLE}>{persona.name}</div>
      </div>
      <div tw='flex'>
        {stats.map(stat => (
          <div key={stat.label} tw='mr-[72px] flex flex-col'>
            <div tw='text-[60px]'>{stat.value}</div>
            <div tw='text-[20px] uppercase tracking-wider text-[#8c8c8c]'>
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
