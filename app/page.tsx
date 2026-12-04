import type { Metadata } from 'next';

import { getMarqueeMakers } from '@/lib/server/leaderboard-data';
import WrappedApp from '@/components/WrappedApp';
import { loadHomeData } from '@/lib/home-data';
import type { TMarqueeMakers } from '@/lib/marquee';
import { isAuthErrorCode, LOGIN_PATH } from '@/lib/oauth';
import { getSessionToken } from '@/lib/session';
import { HOME_PAGE_METADATA } from '@/lib/site-metadata';

export const metadata: Metadata = HOME_PAGE_METADATA;

type TPageProps = {
  searchParams: Promise<{ auth_error?: string | string[] }>;
};

const loadTopMakers = async (): Promise<TMarqueeMakers | null> => {
  try {
    return await getMarqueeMakers();
  } catch (error) {
    console.error('Failed to load top makers', error);
    return null;
  }
};

const Page = async ({ searchParams }: TPageProps) => {
  const { hasSession, authError, topMakers } = await loadHomeData({
    authErrorParam: searchParams.then(params => params.auth_error),
    readSessionToken: getSessionToken,
    loadTopMakers,
    isAuthErrorCode,
  });

  return (
    <WrappedApp
      hasSession={hasSession}
      authError={authError}
      loginPath={LOGIN_PATH}
      topMakers={topMakers}
    />
  );
};

export default Page;
