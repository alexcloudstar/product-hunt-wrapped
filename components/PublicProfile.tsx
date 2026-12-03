'use client';

import Image from 'next/image';
import Link from 'next/link';

import PublicShareActions from '@/components/PublicShareActions';
import YearsPanel from '@/components/YearsPanel';
import { LEADERBOARD_PATH } from '@/lib/leaderboard-links';
import { selectPersona } from '@/lib/personas';
import {
  AVATAR_SIZE,
  HOME_PATH,
  VIEW_ON_PRODUCT_HUNT_LABEL,
  WRAP_YOUR_OWN_LABEL,
} from '@/lib/profile-ui';
import {
  getProductHuntProfileUrl,
  getPublicProfilePath,
  type YearCardModel,
} from '@/lib/profile-view';
import type { PublicMaker } from '@/lib/public-profile';
import { getPublicShareText, getWrappedYearsLabel } from '@/lib/share';
import { toAbsoluteUrl } from '@/lib/site-url';
import { WRAP_YEAR } from '@/lib/year';
import type { YearSummary } from '@/lib/year-summary';

type TPublicProfileProps = {
  maker: PublicMaker;
};

const BRAND_LABEL = 'PH WRAPPED';
const BRAND_MARK = '.';
const LEADERBOARD_LABEL = 'Leaderboard';
const SECONDARY_LINK_CLASS =
  'min-h-11 inline-flex items-center text-[11px] font-extrabold text-white/50 transition-colors hover:text-white/80';

const toYearCardModel = (summary: YearSummary): YearCardModel => ({
  summary,
  persona: selectPersona(summary),
  isCurrentYear: summary.year === WRAP_YEAR,
  isTeased: false,
});

const PublicProfile = ({ maker }: TPublicProfileProps) => {
  const { username, name, headline, avatarUrl, years } = maker;
  const models = years.map(toYearCardModel);
  const [newestModel] = models;
  const shareText = getPublicShareText(
    username,
    selectPersona(newestModel.summary),
    newestModel.summary.year
  );
  const shareUrl = toAbsoluteUrl(getPublicProfilePath(username));
  const displayName = name ?? `@${username}`;

  return (
    <main className='min-h-dvh select-text bg-black px-[18px] pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white lg:px-9 lg:py-7'>
      <div className='mx-auto flex w-full max-w-md flex-col gap-5 lg:grid lg:min-h-[calc(100dvh-3.5rem)] lg:max-w-5xl lg:grid-cols-[240px_1fr] lg:gap-9'>
        <div className='contents lg:flex lg:flex-col lg:justify-between lg:gap-8'>
          <header className='order-1 flex flex-col gap-4 lg:order-none lg:gap-[18px]'>
            <p className='text-xs font-black italic tracking-tight'>
              {BRAND_LABEL}
              <span className='text-[#FF6154]'>{BRAND_MARK}</span>
            </p>
            <div className='flex items-center gap-3 lg:flex-col lg:items-start lg:gap-3.5'>
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt=''
                  width={AVATAR_SIZE}
                  height={AVATAR_SIZE}
                  unoptimized
                  className='size-12 shrink-0 rounded-full lg:size-16'
                />
              ) : (
                <div className='size-12 shrink-0 rounded-full bg-white/10 lg:size-16' />
              )}
              <div className='min-w-0'>
                <h1 className='truncate text-base font-black lg:text-[22px]'>
                  {displayName}
                </h1>
                {name && (
                  <p className='text-[11px] font-bold text-white/40 lg:text-xs'>
                    @{username}
                  </p>
                )}
                <p className='text-[11px] font-bold text-white/40 lg:mt-1 lg:text-xs'>
                  {getWrappedYearsLabel(models.length)}
                </p>
                {headline && (
                  <p className='mt-1 text-xs text-white/45 lg:mt-4'>{headline}</p>
                )}
              </div>
            </div>
          </header>

          <div className='order-3 flex flex-col gap-2 lg:order-none'>
            <Link
              href={HOME_PATH}
              className='w-full min-h-11 inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-black text-black transition-all active:scale-95'
            >
              {WRAP_YOUR_OWN_LABEL}
            </Link>
            <PublicShareActions text={shareText} url={shareUrl} />
            <div className='flex items-center justify-center gap-4 lg:justify-start'>
              <Link
                href={LEADERBOARD_PATH}
                className={SECONDARY_LINK_CLASS}
              >
                {LEADERBOARD_LABEL}
              </Link>
              <a
                href={getProductHuntProfileUrl(username)}
                target='_blank'
                rel='noopener noreferrer'
                className={SECONDARY_LINK_CLASS}
              >
                {VIEW_ON_PRODUCT_HUNT_LABEL}
              </a>
            </div>
          </div>
        </div>

        <YearsPanel
          models={models}
          initialYear={newestModel.summary.year}
          pastVariant='full'
        />
      </div>
    </main>
  );
};

export default PublicProfile;
