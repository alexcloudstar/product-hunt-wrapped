import { motion } from 'framer-motion';
import { useMemo } from 'react';

import type { WrapAccount, WrapData } from '@/app/actions/getUserData';
import ProfileIdentity from '@/components/ProfileIdentity';
import ProfileSkeleton from '@/components/ProfileSkeleton';
import YearsPanel from '@/components/YearsPanel';
import {
  getProfileView,
  getPublicLinkPath,
  getReplayYearLabel,
  getWrapYearLabel,
  type YearCardModel,
} from '@/lib/profile-view';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

type TProfileScreenProps = {
  wrapData: WrapData | null;
  account: WrapAccount | null;
  finishedYears: number[];
  revealedYears: number[];
  initialYear: number;
  loginPath: string;
  loadError: string | null;
  onStartYear: (year: number) => void;
  onStatsRemoved: () => void;
  onRetry: () => void;
};

const YEAR_BUTTON_CLASS =
  'w-full min-h-11 rounded-xl px-5 py-3 text-sm font-black active:scale-95 transition-all disabled:cursor-not-allowed disabled:opacity-60';

const ProfileScreen = ({
  wrapData,
  account,
  finishedYears,
  revealedYears,
  initialYear,
  loginPath,
  loadError,
  onStartYear,
  onStatsRemoved,
  onRetry,
}: TProfileScreenProps) => {
  const launches = wrapData?.launches;
  const thumbnails = account?.thumbnails;
  const models = useMemo(
    () =>
      launches && thumbnails
        ? getProfileView({
            launches,
            currentYear: WRAP_YEAR,
            thumbnails,
            revealedYears: finishedYears,
          })
        : [],
    [launches, thumbnails, finishedYears]
  );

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
    const publicPath = getPublicLinkPath({
      username: data.profile.username,
      hasPublicPage: savedAccount.hasPublicPage,
      models,
      sessionRevealedYears: revealedYears,
      savedRevealedYears: savedAccount.revealedYears,
    });

    return (
      <>
        <ProfileIdentity
          profile={data.profile}
          publicPath={publicPath}
          loginPath={loginPath}
          isStatsRemoved={savedAccount.hasOptedOut}
          onStatsRemoved={onStatsRemoved}
        />
        <YearsPanel
          models={models}
          initialYear={initialYear}
          pastVariant='compact'
          renderAction={renderAction}
        />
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
            onRetry={onRetry}
          />
        )}
      </div>
    </motion.div>
  );
};

export default ProfileScreen;
