import type { TMarqueeMakers } from './marquee';
import type { TAuthErrorCode } from './oauth';

type THomeDataSources = {
  authErrorParam: Promise<string | string[] | undefined>;
  readSessionToken: () => Promise<string | null>;
  loadTopMakers: () => Promise<TMarqueeMakers | null>;
  isAuthErrorCode: (value: unknown) => value is TAuthErrorCode;
};

type THomeData = {
  hasSession: boolean;
  authError: TAuthErrorCode | null;
  topMakers: TMarqueeMakers | null;
};

export const loadHomeData = async ({
  authErrorParam,
  readSessionToken,
  loadTopMakers,
  isAuthErrorCode,
}: THomeDataSources): Promise<THomeData> => {
  const [authErrorValue, sessionToken] = await Promise.all([authErrorParam, readSessionToken()]);

  if (sessionToken !== null) {
    return { hasSession: true, authError: null, topMakers: null };
  }

  return {
    hasSession: false,
    authError: isAuthErrorCode(authErrorValue) ? authErrorValue : null,
    topMakers: await loadTopMakers(),
  };
};
