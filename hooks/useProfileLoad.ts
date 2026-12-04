import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { getUserData } from '@/app/actions/getUserData';
import type { TGetUserDataResult, TWrapAccount, TWrapData } from '@/app/actions/getUserData';
import { planLoadResult, type TLoadPlan, type TProfileLoad } from '@/lib/profile-load';

export type TFailedLoadPlan = Exclude<TLoadPlan, { status: 'ready' }>;

type TProfileLoadInput = {
  hasSession: boolean;
  onLoadFailed: (plan: TFailedLoadPlan) => void;
};

const LOAD_LOG_MESSAGE = 'Failed to load user data';

const LOADING: TProfileLoad = { status: 'loading' };
const READY: TProfileLoad = { status: 'ready' };

const fetchUserData = async (): Promise<TGetUserDataResult | null> => {
  try {
    return await getUserData();
  } catch (error) {
    console.error(LOAD_LOG_MESSAGE, error);
    return null;
  }
};

export const useProfileLoad = ({ hasSession, onLoadFailed }: TProfileLoadInput) => {
  const [wrapData, setWrapData] = useState<TWrapData | null>(null);
  const [account, setAccount] = useState<TWrapAccount | null>(null);
  const [profileLoad, setProfileLoad] = useState<TProfileLoad>(LOADING);
  const hasStartedFetchRef = useRef(false);

  const loadUserData = async () => {
    const plan = planLoadResult(await fetchUserData());
    if (plan.status === 'ready') {
      setWrapData(plan.data);
      setAccount(plan.account);
      setProfileLoad(READY);
      return;
    }
    setProfileLoad({ status: 'failed', message: plan.message });
    onLoadFailed(plan);
  };

  const loadOnMount = useEffectEvent(() => {
    loadUserData();
  });

  useEffect(() => {
    if (!hasSession || hasStartedFetchRef.current) return;
    hasStartedFetchRef.current = true;
    loadOnMount();
  }, [hasSession]);

  const retryLoad = () => {
    setProfileLoad(LOADING);
    loadUserData();
  };

  const markStatsRemoved = () => {
    setAccount(
      current =>
        current && {
          ...current,
          hasOptedOut: true,
          hasPublicPage: false,
          leaderboardPositions: {},
        },
    );
  };

  return { wrapData, account, profileLoad, retryLoad, markStatsRemoved };
};
