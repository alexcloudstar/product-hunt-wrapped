'use client';

import Image from 'next/image';
import Link from 'next/link';

import CompareWithFriend from '@/components/CompareWithFriend';
import PublicShareActions from '@/components/PublicShareActions';
import YearsPanel from '@/components/YearsPanel';
import { LEADERBOARD_PATH } from '@/lib/leaderboard-links';
import { selectPersona } from '@/lib/personas';
import {
  AVATAR_SIZE,
  HOME_PATH,
  MAIN_ACTION_WIDTH_CLASS,
  PROFILE_LAYOUT_CLASS,
  PROFILE_LINKS_CLASS,
  PROFILE_SIDEBAR_CLASS,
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
import { TEXT_LINK_CLASS, getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import type { YearSummary } from '@/lib/year-summary';

type TPublicProfileProps = {
  maker: PublicMaker;
};

const BRAND_LABEL = 'PH WRAPPED';
const BRAND_MARK = '.';
const LEADERBOARD_LABEL = 'Leaderboard';

const toYearCardModel = (summary: YearSummary): YearCardModel => ({
  summary,
  persona: selectPersona(summary),
  comparison: null,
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
    <main className='min-h-dvh select-text bg-black px-5 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-white lg:px-10 lg:py-9'>
      <div className={PROFILE_LAYOUT_CLASS}>
        <div className={PROFILE_SIDEBAR_CLASS}>
          <header className='order-1 flex flex-col gap-5 lg:order-none lg:gap-6'>
            <p className='text-xs font-black italic tracking-tight'>
              {BRAND_LABEL}
              <span className='text-ph'>{BRAND_MARK}</span>
            </p>
            <div className='flex items-center gap-4 lg:flex-col lg:items-start lg:gap-4'>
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
                  <p className='mt-0.5 text-[11px] font-bold text-white/50 lg:text-xs'>
                    @{username}
                  </p>
                )}
                <p className='mt-0.5 text-[11px] font-bold text-white/50 lg:mt-1.5 lg:text-xs'>
                  {getWrappedYearsLabel(models.length)}
                </p>
                {headline && (
                  <p className='mt-1.5 text-xs text-white/50 lg:mt-5'>{headline}</p>
                )}
              </div>
            </div>
          </header>

          <div className='order-3 flex flex-col gap-4 lg:order-none'>
            <Link
              href={HOME_PATH}
              className={cn(
                getButtonClass('primary'),
                MAIN_ACTION_WIDTH_CLASS,
                'lg:self-start'
              )}
            >
              {WRAP_YOUR_OWN_LABEL}
            </Link>
            <PublicShareActions text={shareText} url={shareUrl} />
            <CompareWithFriend username={username} />
            <div className={PROFILE_LINKS_CLASS}>
              <Link href={LEADERBOARD_PATH} className={TEXT_LINK_CLASS}>
                {LEADERBOARD_LABEL}
              </Link>
              <a
                href={getProductHuntProfileUrl(username)}
                target='_blank'
                rel='noopener noreferrer'
                className={TEXT_LINK_CLASS}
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
