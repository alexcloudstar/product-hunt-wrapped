import { ImageResponse } from 'next/og';
import { connection } from 'next/server';

import { getComparison } from '@/app/actions/getComparison';
import { PH_ORANGE } from '@/lib/brand';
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

const ACCENT_STYLE = { color: PH_ORANGE };
const BRAND_LABEL = 'PH WRAPPED.';
const SITE_NAME = 'Product Hunt Wrapped';
const VERSUS_LABEL = 'vs';
const AVATAR_SIZE = 72;

const REVALIDATE_CACHE_HEADERS = {
  'cache-control': 'public, max-age=0, must-revalidate',
};
const IMAGE_RESPONSE_OPTIONS = { ...size, headers: REVALIDATE_CACHE_HEADERS };

const renderSiteImage = () => (
  <div tw='flex h-full w-full flex-col items-center justify-center bg-black text-white'>
    <div tw='text-[40px]' style={ACCENT_STYLE}>{BRAND_LABEL}</div>
    <div tw='mt-6 text-[80px]'>{SITE_NAME}</div>
  </div>
);

const renderColumn = ({ side, handle, avatarDataUrl, persona }: OgColumn, rows: CompareStatRow[]) => (
  <div key={side} tw='flex w-[480px] flex-col overflow-hidden'>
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
    <div tw='mt-5 text-[38px]' style={ACCENT_STYLE}>{persona.name}</div>
    <div tw='mt-8 flex flex-wrap'>
      {rows.map(row => (
        <div key={row.label} tw='mb-6 flex w-[240px] flex-col'>
          <div tw='text-[48px]' style={row.winner === side ? ACCENT_STYLE : undefined}>
            {row.values[side]}
          </div>
          <div tw='text-[18px] uppercase tracking-wider text-[#8c8c8c]'>{row.label}</div>
        </div>
      ))}
    </div>
  </div>
);

const renderCompareImage = (year: number, columns: OgColumn[], rows: CompareStatRow[]) => {
  const [leftColumn, rightColumn] = columns;
  return (
    <div tw='flex h-full w-full flex-col bg-black px-[64px] py-[56px] text-white'>
      <div tw='flex items-center justify-between'>
        <div tw='text-[28px]' style={ACCENT_STYLE}>{BRAND_LABEL}</div>
        <div tw='text-[28px] text-[#8c8c8c]'>{String(year)}</div>
      </div>
      <div tw='mt-10 flex flex-1 justify-between'>
        {renderColumn(leftColumn, rows)}
        <div tw='flex items-center text-[40px] text-[#808080]'>{VERSUS_LABEL}</div>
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
