import Image from 'next/image';
import Link from 'next/link';

import type { WrapProfile } from '@/app/actions/getUserData';
import AccountActions from '@/components/AccountActions';
import { LEADERBOARD_PATH } from '@/lib/leaderboard-links';
import { AVATAR_SIZE, VIEW_ON_PRODUCT_HUNT_LABEL } from '@/lib/profile-ui';
import { getProductHuntProfileUrl } from '@/lib/profile-view';

const PUBLIC_PAGE_LABEL = 'Your public page';
const LEADERBOARD_LABEL = 'Leaderboard';
const LINK_CLASS =
  'min-h-11 inline-flex items-center text-[11px] font-extrabold text-white/50 hover:text-white/80 transition-colors';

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
    <div className='contents lg:flex lg:flex-col lg:justify-between lg:gap-8'>
      <header className='order-1 flex items-center gap-3 lg:order-none lg:flex-col lg:items-start lg:gap-3.5'>
        {profileImage ? (
          <Image
            src={profileImage}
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
            {name}
          </h1>
          <p className='text-[11px] font-bold text-white/40 lg:text-xs'>
            @{username}
          </p>
          {headline && (
            <p className='mt-1 text-xs text-white/45 lg:mt-4'>{headline}</p>
          )}
        </div>
      </header>

      <div className='order-3 flex flex-col items-center gap-1 lg:order-none lg:items-start'>
        {publicPath && (
          <a href={publicPath} className={LINK_CLASS}>
            {PUBLIC_PAGE_LABEL}:&nbsp;
            <span className='text-[#FF6154] underline underline-offset-4'>
              {publicPath}
            </span>
          </a>
        )}
        <Link href={LEADERBOARD_PATH} className={LINK_CLASS}>
          {LEADERBOARD_LABEL}
        </Link>
        <a
          href={getProductHuntProfileUrl(username)}
          target='_blank'
          rel='noopener noreferrer'
          className={LINK_CLASS}
        >
          {VIEW_ON_PRODUCT_HUNT_LABEL}
        </a>
        <AccountActions
          loginPath={loginPath}
          isRemoved={isStatsRemoved}
          onRemoved={onStatsRemoved}
          className='lg:-ml-2 lg:items-start'
        />
      </div>
    </div>
  );
};

export default ProfileIdentity;
