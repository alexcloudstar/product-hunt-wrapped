'use client';

import Link from 'next/link';
import { useState } from 'react';

import CompareWithFriend from '@/components/CompareWithFriend';
import PublicShareActions from '@/components/PublicShareActions';
import Avatar from '@/components/ui/Avatar';
import LabelWithArrow from '@/components/ui/LabelWithArrow';
import WrappedMark from '@/components/ui/WrappedMark';
import YearsPanel from '@/components/YearsPanel';
import { CURRENT_LEADERBOARD_PATH } from '@/lib/leaderboard-links';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import { selectPersona } from '@/lib/personas';
import { PROFILE_PAGE_CLASS } from '@/lib/styles/profile-styles';
import {
  HOME_PATH,
  MAIN_ACTION_WIDTH_CLASS,
  PROFILE_LAYOUT_CLASS,
  PROFILE_LINKS_CLASS,
  PROFILE_SIDEBAR_CLASS,
  VIEW_ON_PRODUCT_HUNT_LABEL,
  WRAP_YOUR_OWN_LABEL,
} from '@/lib/styles/profile-ui';
import {
  getProductHuntProfileUrl,
  getPublicProfilePath,
  type TYearCardModel,
} from '@/lib/profile-view';
import type { TPublicMaker } from '@/lib/public-profile';
import { getPublicShareText, getWrappedYearsLabel } from '@/lib/share';
import { toAbsoluteUrl } from '@/lib/site-url';
import { TEXT_LINK_CLASS, getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';
import { getSelectedYearPersona } from '@/lib/year-card-persona';
import type { TYearSummary } from '@/lib/year-summary';

type TPublicProfileProps = {
  maker: TPublicMaker;
};

const LEADERBOARD_LABEL = 'Leaderboard';
const IDENTITY_LINE_CLASS = 'mt-0.5 text-label font-bold text-persona-muted lg:text-xs';
const HEADLINE_CLASS = 'mt-1.5 text-xs text-persona-muted lg:mt-5';

const toYearCardModel = (summary: TYearSummary): TYearCardModel => ({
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
  const [selectedYear, setSelectedYear] = useState(newestModel.summary.year);
  const shareText = getPublicShareText(
    username,
    selectPersona(newestModel.summary),
    newestModel.summary.year,
  );
  const shareUrl = toAbsoluteUrl(getPublicProfilePath(username));
  const displayName = name ?? `@${username}`;

  return (
    <main
      className={PROFILE_PAGE_CLASS}
      {...getPersonaDataProps(getSelectedYearPersona(models, selectedYear))}
    >
      <div className={PROFILE_LAYOUT_CLASS}>
        <div className={PROFILE_SIDEBAR_CLASS}>
          <header className='order-1 flex flex-col gap-5 lg:order-none lg:gap-6'>
            <WrappedMark year={WRAP_YEAR} href={HOME_PATH} />
            <div className='flex items-center gap-4 lg:flex-col lg:items-start lg:gap-4'>
              <Avatar src={avatarUrl} size='xl' />
              <div className='min-w-0'>
                <h1 className='truncate text-base font-black lg:text-heading'>{displayName}</h1>
                {name && <p className={IDENTITY_LINE_CLASS}>@{username}</p>}
                <p className={cn(IDENTITY_LINE_CLASS, 'lg:mt-1.5')}>
                  {getWrappedYearsLabel(models.length)}
                </p>
                {headline && <p className={HEADLINE_CLASS}>{headline}</p>}
              </div>
            </div>
          </header>

          <div className='order-3 flex flex-col gap-4 lg:order-none'>
            <Link
              href={HOME_PATH}
              className={cn(getButtonClass('primary'), MAIN_ACTION_WIDTH_CLASS, 'lg:self-start')}
            >
              <LabelWithArrow label={WRAP_YOUR_OWN_LABEL} />
            </Link>
            <PublicShareActions text={shareText} url={shareUrl} />
            <CompareWithFriend username={username} />
            <div className={PROFILE_LINKS_CLASS}>
              <Link href={CURRENT_LEADERBOARD_PATH} className={TEXT_LINK_CLASS}>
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
          selectedYear={selectedYear}
          onSelectYear={setSelectedYear}
          pastVariant='full'
        />
      </div>
    </main>
  );
};

export default PublicProfile;
