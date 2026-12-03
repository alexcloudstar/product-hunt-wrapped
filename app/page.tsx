import type { Metadata } from 'next';

import { getMarqueeMakers } from '@/app/actions/leaderboard-data';
import WrappedApp from '@/components/WrappedApp';
import type { MarqueeMakers } from '@/lib/marquee';
import { isAuthErrorCode, LOGIN_PATH } from '@/lib/oauth';
import { getSessionToken } from '@/lib/session';
import { HOME_PAGE_METADATA } from '@/lib/site-metadata';

export const metadata: Metadata = HOME_PAGE_METADATA;

type TPageProps = {
  searchParams: Promise<{ auth_error?: string | string[] }>;
};

const loadTopMakers = async (): Promise<MarqueeMakers | null> => {
  try {
    return await getMarqueeMakers();
  } catch (error) {
    console.error('Failed to load top makers', error);
    return null;
  }
};

const Page = async ({ searchParams }: TPageProps) => {
  const { auth_error: authErrorParam } = await searchParams;
  const hasSession = (await getSessionToken()) !== null;
  const topMakers = await loadTopMakers();
  const authError =
    !hasSession && isAuthErrorCode(authErrorParam) ? authErrorParam : null;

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
