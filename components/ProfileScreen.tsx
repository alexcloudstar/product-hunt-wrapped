import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';

import type { WrapAccount, WrapData } from '@/app/actions/getUserData';
import ProfileIdentity from '@/components/ProfileIdentity';
import ProfileSkeleton from '@/components/ProfileSkeleton';
import YearCard from '@/components/YearCard';
import YearTabs from '@/components/YearTabs';
import {
  getProfileView,
  getPublicProfilePath,
  getReplayYearLabel,
  getWrapYearLabel,
  hasVisiblePublicYear,
  mergeRevealedYears,
  type YearCardModel,
} from '@/lib/profile-view';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

type TProfileScreenProps = {
  wrapData: WrapData | null;
  account: WrapAccount | null;
  revealedYears: number[];
  initialYear: number;
  loginPath: string;
  loadError: string | null;
  onStartYear: (year: number) => void;
  onStatsRemoved: () => void;
  onRetry: () => void;
};

const PAST_YEARS_LABEL = 'Past years';
const YEAR_BUTTON_CLASS =
  'w-full min-h-11 rounded-xl px-5 py-3 text-sm font-black active:scale-95 transition-all disabled:cursor-not-allowed disabled:opacity-60';

const ProfileScreen = ({
  wrapData,
  account,
  revealedYears,
  initialYear,
  loginPath,
  loadError,
  onStartYear,
  onStatsRemoved,
  onRetry,
}: TProfileScreenProps) => {
  const [tabYear, setTabYear] = useState(initialYear);
  const launches = wrapData?.launches;
  const thumbnails = account?.thumbnails;
  const models = useMemo(
    () =>
      launches && thumbnails
        ? getProfileView({
            launches,
            currentYear: WRAP_YEAR,
            thumbnails,
            revealedYears,
          })
        : [],
    [launches, thumbnails, revealedYears]
  );
  const currentModel = models.find(model => model.isCurrentYear) ?? models[0];
  const pastModels = models.filter(model => !model.isCurrentYear);
  const tabModel =
    models.find(model => model.summary.year === tabYear) ?? currentModel;

  const renderYearButton = (
    year: number,
    isTeased: boolean,
    isDisabled = false
  ) => (
    <button
      type='button'
      onClick={() => onStartYear(year)}
      disabled={isDisabled}
      className={cn(
        YEAR_BUTTON_CLASS,
        isTeased
          ? 'bg-white text-black'
          : 'bg-white/6 text-white hover:bg-white/10'
      )}
    >
      {isTeased ? getWrapYearLabel(year) : getReplayYearLabel(year)}
    </button>
  );

  const renderAction = ({ summary, isTeased }: YearCardModel) =>
    renderYearButton(summary.year, isTeased);

  const renderProfile = (data: WrapData, savedAccount: WrapAccount) => {
    const publicPath =
      savedAccount.hasPublicPage &&
      hasVisiblePublicYear(
        models,
        mergeRevealedYears(revealedYears, savedAccount.revealedYears)
      )
        ? getPublicProfilePath(data.profile.username)
        : null;

    return (
      <>
        <ProfileIdentity
          profile={data.profile}
          publicPath={publicPath}
          loginPath={loginPath}
          isStatsRemoved={savedAccount.hasOptedOut}
          onStatsRemoved={onStatsRemoved}
        />

        <section className='order-2 lg:order-none'>
          <div className='lg:hidden'>
            <YearTabs
              years={models.map(model => model.summary.year)}
              selectedYear={tabModel.summary.year}
              onSelect={setTabYear}
            />
            <YearCard
              model={tabModel}
              variant='full'
              action={renderAction(tabModel)}
            />
          </div>

          <div className='hidden lg:flex lg:flex-col lg:gap-[18px]'>
            <YearCard
              model={currentModel}
              variant='full'
              action={renderAction(currentModel)}
            />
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
                      variant='compact'
                      action={renderAction(model)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </>
    );
  };

  return (
    <motion.div
      exit={{ opacity: 0 }}
      className='min-h-dvh select-text px-[18px] pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:px-9 lg:py-7'
    >
      <div className='mx-auto flex w-full max-w-md flex-col gap-5 lg:grid lg:min-h-[calc(100dvh-3.5rem)] lg:max-w-5xl lg:grid-cols-[240px_1fr] lg:gap-9'>
        {wrapData && account ? (
          renderProfile(wrapData, account)
        ) : (
          <ProfileSkeleton
            year={WRAP_YEAR}
            loginPath={loginPath}
            action={renderYearButton(WRAP_YEAR, true, loadError !== null)}
            loadError={loadError}
            onSelectYear={setTabYear}
            onRetry={onRetry}
          />
        )}
      </div>
    </motion.div>
  );
};

export default ProfileScreen;
