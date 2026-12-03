'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

import ShareButton from '@/components/ShareButton';
import YearCard from '@/components/YearCard';
import YearTabs from '@/components/YearTabs';
import { selectPersona } from '@/lib/personas';
import { getProductHuntProfileUrl, type YearCardModel } from '@/lib/profile-view';
import type { PublicMaker } from '@/lib/public-profile';
import { getShareText, getWrappedYearsLabel } from '@/lib/share';
import { WRAP_YEAR } from '@/lib/year';
import type { YearSummary } from '@/lib/year-summary';

type TPublicProfileProps = {
  maker: PublicMaker;
};

const AVATAR_SIZE = 64;
const HOME_PATH = '/';
const BRAND_LABEL = 'PH WRAPPED';
const BRAND_MARK = '.';
const WRAP_YOUR_OWN_LABEL = 'Wrap your own year →';
const VIEW_ON_PRODUCT_HUNT_LABEL = 'View on Product Hunt';
const PAST_YEARS_LABEL = 'Past years';

const toYearCardModel = (summary: YearSummary): YearCardModel => ({
  summary,
  persona: selectPersona(summary),
  isCurrentYear: summary.year === WRAP_YEAR,
  isTeased: false,
});

const PublicProfile = ({ maker }: TPublicProfileProps) => {
  const { username, name, headline, avatarUrl, years } = maker;
  const models = years.map(toYearCardModel);
  const [newestModel, ...pastModels] = models;
  const [tabYear, setTabYear] = useState(newestModel.summary.year);
  const tabModel =
    models.find(model => model.summary.year === tabYear) ?? newestModel;
  const shareText = getShareText(
    username,
    selectPersona(newestModel.summary),
    newestModel.summary.year
  );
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
                  alt={displayName}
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
            <ShareButton shareText={shareText} />
            <a
              href={getProductHuntProfileUrl(username)}
              target='_blank'
              rel='noopener noreferrer'
              className='min-h-11 inline-flex items-center justify-center text-[11px] font-extrabold text-white/50 transition-colors hover:text-white/80 lg:justify-start'
            >
              {VIEW_ON_PRODUCT_HUNT_LABEL}
            </a>
          </div>
        </div>

        <section className='order-2 lg:order-none'>
          <div className='lg:hidden'>
            <YearTabs
              years={models.map(model => model.summary.year)}
              selectedYear={tabModel.summary.year}
              onSelect={setTabYear}
            />
            <YearCard model={tabModel} variant='full' />
          </div>

          <div className='hidden lg:flex lg:flex-col lg:gap-[18px]'>
            <YearCard model={newestModel} variant='full' />
            {pastModels.length > 0 && (
              <div>
                <h2 className='mb-2.5 text-[9px] font-black uppercase tracking-[0.3em] text-white/30'>
                  {PAST_YEARS_LABEL}
                </h2>
                <div className='grid grid-cols-2 gap-3.5'>
                  {pastModels.map(model => (
                    <YearCard
                      key={model.summary.year}
                      model={model}
                      variant='full'
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default PublicProfile;
