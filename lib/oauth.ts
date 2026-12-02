import { NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';

export const PH_AUTHORIZE_URL = 'https://api.producthunt.com/v2/oauth/authorize';
export const PH_TOKEN_URL = 'https://api.producthunt.com/v2/oauth/token';
export const PH_SCOPE = 'public private';
export const CALLBACK_PATH = '/api/auth/callback';
export const LOGIN_PATH = '/api/auth/login';
export const AUTH_ERROR_CODES = ['denied', 'expired', 'failed'] as const;

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number];

const RANDOM_BYTES_LENGTH = 32;
const BASE64_URL_ENCODING = 'base64url';
const HASH_ALGORITHM = 'SHA-256';
const CODE_CHALLENGE_METHOD = 'S256';
const RESPONSE_TYPE = 'code';
const GRANT_TYPE = 'authorization_code';
const AUTH_ERROR_PARAM = 'auth_error';
const SAME_ORIGIN_FETCH_SITE = 'same-origin';
const FORM_CONTENT_TYPE = 'application/x-www-form-urlencoded';
const JSON_CONTENT_TYPE = 'application/json';
const TOKEN_REJECTED_MESSAGE = 'Product Hunt code exchange rejected, status:';
const TOKEN_MISSING_MESSAGE = 'Product Hunt code exchange returned no credential, status:';
const HTTP_BAD_REQUEST = 400;
const HTTP_UNSUPPORTED_MEDIA_TYPE = 415;

type PkcePair = { codeVerifier: string; codeChallenge: string };

function toBase64Url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString(BASE64_URL_ENCODING);
}

function createRandomToken(): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(RANDOM_BYTES_LENGTH)));
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function hasAccessToken(body: unknown): body is { access_token: string } {
  return (
    typeof body === 'object' &&
    body !== null &&
    'access_token' in body &&
    isNonEmptyString(body.access_token)
  );
}

async function readPhErrorField(response: Response): Promise<string | undefined> {
  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return undefined;
    }
    throw error;
  }
  if (typeof body === 'object' && body !== null && 'error' in body) {
    return typeof body.error === 'string' ? body.error : undefined;
  }
  return undefined;
}

export function isAuthErrorCode(value: unknown): value is AuthErrorCode {
  return AUTH_ERROR_CODES.some((code) => code === value);
}

export function isSameOriginRequest(input: {
  origin: string | null;
  secFetchSite: string | null;
  appOrigin: string;
}): boolean {
  return (
    input.secFetchSite === SAME_ORIGIN_FETCH_SITE ||
    input.origin === input.appOrigin
  );
}

export function getRedirectUri(): string {
  return `${getEnv().appOrigin}${CALLBACK_PATH}`;
}

export function createState(): string {
  return createRandomToken();
}

export async function createPkcePair(): Promise<PkcePair> {
  const codeVerifier = createRandomToken();
  const digest = await crypto.subtle.digest(
    HASH_ALGORITHM,
    new TextEncoder().encode(codeVerifier)
  );
  return { codeVerifier, codeChallenge: toBase64Url(new Uint8Array(digest)) };
}

export function buildAuthorizeUrl(input: {
  state: string;
  codeChallenge: string;
}): string {
  const params = new URLSearchParams({
    client_id: getEnv().phClientId,
    redirect_uri: getRedirectUri(),
    response_type: RESPONSE_TYPE,
    scope: PH_SCOPE,
    state: input.state,
    code_challenge: input.codeChallenge,
    code_challenge_method: CODE_CHALLENGE_METHOD,
  });
  return `${PH_AUTHORIZE_URL}?${params.toString()}`;
}

export async function exchangeCodeForToken(input: {
  code: string;
  codeVerifier: string;
}): Promise<string | null> {
  const env = getEnv();
  const fields = {
    client_id: env.phClientId,
    client_secret: env.phClientSecret,
    redirect_uri: getRedirectUri(),
    grant_type: GRANT_TYPE,
    code: input.code,
    code_verifier: input.codeVerifier,
  };

  let response = await fetch(PH_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': FORM_CONTENT_TYPE,
      Accept: JSON_CONTENT_TYPE,
    },
    body: new URLSearchParams(fields).toString(),
  });

  if (
    response.status === HTTP_BAD_REQUEST ||
    response.status === HTTP_UNSUPPORTED_MEDIA_TYPE
  ) {
    response = await fetch(PH_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': JSON_CONTENT_TYPE,
        Accept: JSON_CONTENT_TYPE,
      },
      body: JSON.stringify(fields),
    });
  }

  if (!response.ok) {
    const phError = await readPhErrorField(response);
    console.error(TOKEN_REJECTED_MESSAGE, response.status, phError);
    return null;
  }

  const body: unknown = await response.json();
  if (hasAccessToken(body)) {
    return body.access_token;
  }
  console.error(TOKEN_MISSING_MESSAGE, response.status);
  return null;
}

export function authErrorRedirect(code: AuthErrorCode): NextResponse {
  const url = new URL('/', getEnv().appOrigin);
  url.searchParams.set(AUTH_ERROR_PARAM, code);
  return NextResponse.redirect(url);
}
