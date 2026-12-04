import { NextRequest, NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';
import { isSameOriginRequest, revokeAccessToken } from '@/lib/oauth';
import { deleteSession, getSessionToken } from '@/lib/session';

const HTTP_SEE_OTHER = 303;
const HTTP_FORBIDDEN = 403;
const ORIGIN_HEADER = 'origin';
const FETCH_SITE_HEADER = 'sec-fetch-site';

export async function POST(request: NextRequest): Promise<NextResponse> {
  const { appOrigin } = getEnv();
  const isSameOrigin = isSameOriginRequest({
    origin: request.headers.get(ORIGIN_HEADER),
    secFetchSite: request.headers.get(FETCH_SITE_HEADER),
    appOrigin,
  });

  if (!isSameOrigin) {
    return new NextResponse(null, { status: HTTP_FORBIDDEN });
  }

  const token = await getSessionToken();
  if (token !== null) {
    await revokeAccessToken(token);
  }

  await deleteSession();
  return NextResponse.redirect(new URL('/', appOrigin), HTTP_SEE_OTHER);
}
