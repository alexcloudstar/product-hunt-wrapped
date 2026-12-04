import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';

import type { TWrapAccount, TWrapData } from '@/app/actions/getUserData';
import ProfileIdentity from '@/components/ProfileIdentity';
import ProfileSkeleton from '@/components/ProfileSkeleton';
import LabelWithArrow from '@/components/ui/LabelWithArrow';
import YearsPanel from '@/components/YearsPanel';
import { FADE_HIDDEN } from '@/lib/motion/motion-config';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import { PROFILE_PAGE_CLASS } from '@/lib/styles/profile-styles';
import { MAIN_ACTION_WIDTH_CLASS, PROFILE_LAYOUT_CLASS } from '@/lib/styles/profile-ui';
import {
  getProfileView,
  getPublicLinkPath,
  getReplayYearLabel,
  getUnlockedYears,
  getWrapYearLabel,
  type TYearCardModel,
} from '@/lib/profile-view';
import { getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import { getSelectedYearPersona } from '@/lib/year-card-persona';

type TProfileScreenProps = {
  wrapData: TWrapData | null;
  account: TWrapAccount | null;
  finishedYears: number[];
  revealedYears: number[];
  initialYear: number;
  loginPath: string;
  loadError: string | null;
  onStartYear: (year: number) => void;
  onStatsRemoved: () => void;
  onRetry: () => void;
};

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
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const launches = wrapData?.launches;
  const thumbnails = account?.thumbnails;
  const savedRevealedYears = account?.revealedYears;
  const models = useMemo(
    () =>
      launches && thumbnails
        ? getProfileView({
            launches,
            currentYear: WRAP_YEAR,
            thumbnails,
            revealedYears: getUnlockedYears(finishedYears, savedRevealedYears ?? []),
          })
        : [],
    [launches, thumbnails, finishedYears, savedRevealedYears],
  );

  const renderYearButton = (year: number, isTeased: boolean, isDisabled = false) => (
    <button
      type='button'
      onClick={() => onStartYear(year)}
      disabled={isDisabled}
      className={cn(getButtonClass(isTeased ? 'primary' : 'secondary'), MAIN_ACTION_WIDTH_CLASS)}
    >
      {isTeased ? <LabelWithArrow label={getWrapYearLabel(year)} /> : getReplayYearLabel(year)}
    </button>
  );

  const renderAction = ({ summary, isTeased }: TYearCardModel) =>
    renderYearButton(summary.year, isTeased);

  const renderProfile = (data: TWrapData, savedAccount: TWrapAccount) => {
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
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
          pastVariant='compact'
          renderAction={renderAction}
        />
      </>
    );
  };

  return (
    <motion.div
      exit={FADE_HIDDEN}
      className={PROFILE_PAGE_CLASS}
      {...getPersonaDataProps(getSelectedYearPersona(models, selectedYear))}
    >
      <div className={PROFILE_LAYOUT_CLASS}>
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
