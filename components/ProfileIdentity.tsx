import Image from 'next/image';
import Link from 'next/link';

import type { WrapProfile } from '@/app/actions/getUserData';
import AccountActions from '@/components/AccountActions';
import CompareWithFriend from '@/components/CompareWithFriend';
import { LEADERBOARD_PATH } from '@/lib/leaderboard-links';
import {
  AVATAR_IMAGE_CLASS,
  AVATAR_PLACEHOLDER_CLASS,
  SECONDARY_TEXT_CLASS,
} from '@/lib/profile-styles';
import {
  AVATAR_SIZE,
  PROFILE_LINKS_CLASS,
  PROFILE_SIDEBAR_CLASS,
  VIEW_ON_PRODUCT_HUNT_LABEL,
} from '@/lib/profile-ui';
import { getProductHuntProfileUrl } from '@/lib/profile-view';
import { TEXT_LINK_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

const PUBLIC_PAGE_LABEL = 'Your public page';
const LEADERBOARD_LABEL = 'Leaderboard';

type TProfileIdentityProps = {
  profile: WrapProfile;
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
        {profileImage ? (
          <Image
            src={profileImage}
            alt=''
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            unoptimized
            className={cn(AVATAR_IMAGE_CLASS, 'size-12 lg:size-16')}
          />
        ) : (
          <div className={cn(AVATAR_PLACEHOLDER_CLASS, 'size-12 lg:size-16')} />
        )}
        <div className='min-w-0'>
          <h1 className='truncate text-base font-black lg:text-heading'>
            {name}
          </h1>
          <p className={cn('mt-0.5 text-label font-bold lg:text-xs', SECONDARY_TEXT_CLASS)}>
            @{username}
          </p>
          {headline && (
            <p className={cn('mt-1.5 text-xs lg:mt-5', SECONDARY_TEXT_CLASS)}>{headline}</p>
          )}
        </div>
      </header>

      {publicPath && (
        <CompareWithFriend username={username} className='order-3 lg:order-none' />
      )}

      <div className={cn(PROFILE_LINKS_CLASS, 'order-3 lg:order-none')}>
        {publicPath && (
          <a href={publicPath} className={cn(TEXT_LINK_CLASS, 'flex-wrap')}>
            {PUBLIC_PAGE_LABEL}:&nbsp;
            <span className='break-all text-persona-ink'>{publicPath}</span>
          </a>
        )}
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
