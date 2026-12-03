'use client';

import { useSyncExternalStore } from 'react';

import type { ProfileLoad } from '@/lib/profile-load';
import { getProfileStatusText } from '@/lib/profile-status';

type TProfileStatusRegionProps = {
  load: ProfileLoad;
};

const subscribeToNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const ProfileStatusRegion = ({ load }: TProfileStatusRegionProps) => {
  const isHydrated = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot
  );

  return (
    <p role='status' className='sr-only'>
      {isHydrated ? getProfileStatusText(load) : ''}
    </p>
  );
};

export default ProfileStatusRegion;
