import { NextRequest, NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';
import {
  buildAuthorizeUrl,
  createPkcePair,
  createState,
  LOGIN_PATH,
} from '@/lib/oauth';
import { setOAuthState } from '@/lib/session';

const HOST_HEADER = 'host';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { appOrigin } = getEnv();

  if (request.headers.get(HOST_HEADER) !== new URL(appOrigin).host) {
    return NextResponse.redirect(new URL(LOGIN_PATH, appOrigin));
  }

  const state = createState();
  const { codeVerifier, codeChallenge } = await createPkcePair();
  await setOAuthState({ state, codeVerifier });

  return NextResponse.redirect(buildAuthorizeUrl({ state, codeChallenge }));
}
