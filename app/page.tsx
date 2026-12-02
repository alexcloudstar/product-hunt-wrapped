import WrappedApp from '@/components/WrappedApp';
import { isAuthErrorCode, LOGIN_PATH } from '@/lib/oauth';
import { getSessionToken } from '@/lib/session';

type TPageProps = {
  searchParams: Promise<{ auth_error?: string | string[] }>;
};

const Page = async ({ searchParams }: TPageProps) => {
  const { auth_error: authErrorParam } = await searchParams;
  const hasSession = (await getSessionToken()) !== null;
  const authError =
    !hasSession && isAuthErrorCode(authErrorParam) ? authErrorParam : null;

  return (
    <WrappedApp
      hasSession={hasSession}
      authError={authError}
      loginPath={LOGIN_PATH}
    />
  );
};

export default Page;
