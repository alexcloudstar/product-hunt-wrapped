import { NextRequest, NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';
import { authErrorRedirect, exchangeCodeForToken } from '@/lib/oauth';
import { consumeOAuthState, createSession } from '@/lib/session';

const ERROR_PARAM = 'error';
const STATE_PARAM = 'state';
const CODE_PARAM = 'code';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;

  const stateParam = searchParams.get(STATE_PARAM);

  if (searchParams.has(ERROR_PARAM)) {
    await consumeOAuthState(stateParam);
    return authErrorRedirect('denied');
  }

  const stored = await consumeOAuthState(stateParam);
  if (stored === null) {
    return authErrorRedirect('expired');
  }

  const code = searchParams.get(CODE_PARAM);
  if (!code) {
    return authErrorRedirect('failed');
  }

  let accessToken: string | null;
  try {
    accessToken = await exchangeCodeForToken({
      code,
      codeVerifier: stored.codeVerifier,
    });
  } catch (error) {
    console.error('Product Hunt token exchange failed', error);
    return authErrorRedirect('failed');
  }

  if (accessToken === null) {
    return authErrorRedirect('failed');
  }

  await createSession(accessToken);
  return NextResponse.redirect(new URL('/', getEnv().appOrigin));
}
