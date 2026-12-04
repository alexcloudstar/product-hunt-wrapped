import Link from 'next/link';

import type { TWrapProfile } from '@/app/actions/getUserData';
import AccountActions from '@/components/AccountActions';
import CompareWithFriend from '@/components/CompareWithFriend';
import Avatar from '@/components/ui/Avatar';
import { CURRENT_LEADERBOARD_PATH } from '@/lib/leaderboard-links';
import {
  PROFILE_LINKS_CLASS,
  PROFILE_SIDEBAR_CLASS,
  VIEW_ON_PRODUCT_HUNT_LABEL,
} from '@/lib/styles/profile-ui';
import { getProductHuntProfileUrl } from '@/lib/profile-view';
import { TEXT_LINK_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

const PUBLIC_PAGE_LABEL = 'Your public page';
const LEADERBOARD_LABEL = 'Leaderboard';
const HANDLE_CLASS = 'mt-0.5 text-label font-bold text-persona-muted lg:text-xs';
const HEADLINE_CLASS = 'mt-1.5 text-xs text-persona-muted lg:mt-5';

type TProfileIdentityProps = {
  profile: TWrapProfile;
  publicPath: string | null;
  loginPath: string;
  isStatsRemoved: boolean;
  onStatsRemoved: () => void;
};

const ProfileIdentity = ({
  profile,
  publicPath,
  loginPath,
  isStatsRemoved,
  onStatsRemoved,
}: TProfileIdentityProps) => {
  const { name, username, headline, profileImage } = profile;

  return (
    <div className={PROFILE_SIDEBAR_CLASS}>
      <header className='order-1 flex items-center gap-4 lg:order-none lg:flex-col lg:items-start lg:gap-4'>
        <Avatar src={profileImage || null} size='xl' />
        <div className='min-w-0'>
          <h1 className='truncate text-base font-black lg:text-heading'>{name}</h1>
          <p className={HANDLE_CLASS}>@{username}</p>
          {headline && <p className={HEADLINE_CLASS}>{headline}</p>}
        </div>
      </header>

      {publicPath && <CompareWithFriend username={username} className='order-3 lg:order-none' />}

      <div className={cn(PROFILE_LINKS_CLASS, 'order-3 lg:order-none')}>
        {publicPath && (
          <a href={publicPath} className={cn(TEXT_LINK_CLASS, 'flex-wrap')}>
            {PUBLIC_PAGE_LABEL}:&nbsp;
            <span className='break-all text-persona-ink'>{publicPath}</span>
          </a>
        )}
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
        <AccountActions
          loginPath={loginPath}
          isRemoved={isStatsRemoved}
          onRemoved={onStatsRemoved}
          className='lg:items-start'
        />
      </div>
    </div>
  );
};

export default ProfileIdentity;
