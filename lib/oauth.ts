import 'server-only';

import { NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';

const PH_AUTHORIZE_URL = 'https://api.producthunt.com/v2/oauth/authorize';
const PH_TOKEN_URL = 'https://api.producthunt.com/v2/oauth/token';
export const PH_REVOKE_URL = 'https://api.producthunt.com/v2/oauth/revoke';
const PH_SCOPE = 'public private';
const CALLBACK_PATH = '/api/auth/callback';
export const LOGIN_PATH = '/api/auth/login';
const AUTH_ERROR_CODES = ['denied', 'expired', 'failed'] as const;

export type TAuthErrorCode = (typeof AUTH_ERROR_CODES)[number];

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
const TOKEN_FORM_REJECTED_MESSAGE =
  'Product Hunt rejected the form body, retrying as JSON, status:';
const TOKEN_MISSING_MESSAGE = 'Product Hunt code exchange returned no credential, status:';
const TOKEN_UNREADABLE_MESSAGE = 'Product Hunt code exchange returned a non-JSON body, status:';
const REVOKE_REJECTED_MESSAGE = 'Product Hunt token revoke rejected, status:';
const REVOKE_FAILED_MESSAGE = 'Product Hunt token revoke failed';
const REVOKE_TIMEOUT_MS = 3000;
const HTTP_BAD_REQUEST = 400;
const HTTP_UNSUPPORTED_MEDIA_TYPE = 415;
const UNSUPPORTED_MEDIA_TYPE_ERROR = 'unsupported_media_type';
const INVALID_REQUEST_ERROR = 'invalid_request';
const UNREADABLE_BODY_PATTERN = /missing required parameter|content.?type|media.?type/i;

type TPkcePair = { codeVerifier: string; codeChallenge: string };

type TPhErrorBody = { error?: string; description?: string };

type TJsonBodyRead = { isJson: true; body: unknown } | { isJson: false };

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

function readStringField(body: object, field: string): string | undefined {
  const value: unknown = Reflect.get(body, field);
  return typeof value === 'string' ? value : undefined;
}

async function readJsonBody(response: Response): Promise<TJsonBodyRead> {
  try {
    return { isJson: true, body: await response.json() };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { isJson: false };
    }
    throw error;
  }
}

async function readPhError(response: Response): Promise<TPhErrorBody> {
  const read = await readJsonBody(response);
  if (!read.isJson || typeof read.body !== 'object' || read.body === null) {
    return {};
  }
  return {
    error: readStringField(read.body, 'error'),
    description: readStringField(read.body, 'error_description'),
  };
}

export function shouldRetryTokenExchangeAsJson(status: number, phError: TPhErrorBody): boolean {
  if (status === HTTP_UNSUPPORTED_MEDIA_TYPE) {
    return true;
  }
  if (status !== HTTP_BAD_REQUEST) {
    return false;
  }
  if (phError.error === UNSUPPORTED_MEDIA_TYPE_ERROR) {
    return true;
  }
  return (
    phError.error === INVALID_REQUEST_ERROR &&
    UNREADABLE_BODY_PATTERN.test(phError.description ?? '')
  );
}

function postTokenRequest(contentType: string, body: string): Promise<Response> {
  return fetch(PH_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      Accept: JSON_CONTENT_TYPE,
    },
    body,
  });
}

async function readAccessToken(response: Response): Promise<string | null> {
  if (!response.ok) {
    const phError = await readPhError(response);
    console.error(TOKEN_REJECTED_MESSAGE, response.status, phError.error);
    return null;
  }

  const read = await readJsonBody(response);
  if (!read.isJson) {
    console.error(TOKEN_UNREADABLE_MESSAGE, response.status);
    return null;
  }
  if (hasAccessToken(read.body)) {
    return read.body.access_token;
  }
  console.error(TOKEN_MISSING_MESSAGE, response.status);
  return null;
}

export function isAuthErrorCode(value: unknown): value is TAuthErrorCode {
  return AUTH_ERROR_CODES.some(code => code === value);
}

export function isSameOriginRequest(input: {
  origin: string | null;
  secFetchSite: string | null;
  appOrigin: string;
}): boolean {
  return input.secFetchSite === SAME_ORIGIN_FETCH_SITE || input.origin === input.appOrigin;
}

export function getRedirectUri(): string {
  return `${getEnv().appOrigin}${CALLBACK_PATH}`;
}

export function createState(): string {
  return createRandomToken();
}

export async function createPkcePair(): Promise<TPkcePair> {
  const codeVerifier = createRandomToken();
  const digest = await crypto.subtle.digest(HASH_ALGORITHM, new TextEncoder().encode(codeVerifier));
  return { codeVerifier, codeChallenge: toBase64Url(new Uint8Array(digest)) };
}

export function buildAuthorizeUrl(input: { state: string; codeChallenge: string }): string {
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

  const formResponse = await postTokenRequest(
    FORM_CONTENT_TYPE,
    new URLSearchParams(fields).toString(),
  );
  if (formResponse.ok) {
    return readAccessToken(formResponse);
  }

  const formError = await readPhError(formResponse);
  if (!shouldRetryTokenExchangeAsJson(formResponse.status, formError)) {
    console.error(TOKEN_REJECTED_MESSAGE, formResponse.status, formError.error);
    return null;
  }

  console.error(TOKEN_FORM_REJECTED_MESSAGE, formResponse.status, formError.error);
  const jsonResponse = await postTokenRequest(JSON_CONTENT_TYPE, JSON.stringify(fields));
  return readAccessToken(jsonResponse);
}

export async function revokeAccessToken(token: string): Promise<boolean> {
  const env = getEnv();
  const body = new URLSearchParams({
    token,
    client_id: env.phClientId,
    client_secret: env.phClientSecret,
  });

  try {
    const response = await fetch(PH_REVOKE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': FORM_CONTENT_TYPE,
        Accept: JSON_CONTENT_TYPE,
      },
      body: body.toString(),
      signal: AbortSignal.timeout(REVOKE_TIMEOUT_MS),
    });
    if (response.ok) {
      return true;
    }
    const phError = await readPhError(response);
    console.error(REVOKE_REJECTED_MESSAGE, response.status, phError.error);
    return false;
  } catch (error) {
    console.error(REVOKE_FAILED_MESSAGE, error);
    return false;
  }
}

export function authErrorRedirect(code: TAuthErrorCode): NextResponse {
  const url = new URL('/', getEnv().appOrigin);
  url.searchParams.set(AUTH_ERROR_PARAM, code);
  return NextResponse.redirect(url);
}
