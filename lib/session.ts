import { EncryptJWT, errors, jwtDecrypt } from 'jose';
import { cookies } from 'next/headers';

import { getEnv } from '@/lib/env';

export const SESSION_COOKIE = 'ph_session';
export const OAUTH_COOKIE = 'ph_oauth';
export const SESSION_MAX_AGE_SECONDS = 3600;
export const OAUTH_MAX_AGE_SECONDS = 600;

const SESSION_COOKIE_PATH = '/';
const OAUTH_COOKIE_PATH = '/api/auth';
const KEY_MANAGEMENT_ALGORITHM = 'dir';
const CONTENT_ENCRYPTION_ALGORITHM = 'A256GCM';

export type OAuthState = { state: string; codeVerifier: string };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function buildCookieOptions(path: string, maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path,
    maxAge,
  };
}

export async function encryptPayload(
  payload: Record<string, string>,
  maxAgeSeconds: number
): Promise<string> {
  return new EncryptJWT(payload)
    .setProtectedHeader({
      alg: KEY_MANAGEMENT_ALGORITHM,
      enc: CONTENT_ENCRYPTION_ALGORITHM,
    })
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSeconds}s`)
    .encrypt(getEnv().sessionKey);
}

export async function decryptPayload(
  value: string | undefined
): Promise<Record<string, unknown> | null> {
  if (value === undefined) {
    return null;
  }

  try {
    const { payload } = await jwtDecrypt(value, getEnv().sessionKey, {
      keyManagementAlgorithms: [KEY_MANAGEMENT_ALGORITHM],
      contentEncryptionAlgorithms: [CONTENT_ENCRYPTION_ALGORITHM],
    });
    return payload;
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      return null;
    }
    throw error;
  }
}

export async function createSession(accessToken: string): Promise<void> {
  const store = await cookies();
  const value = await encryptPayload({ accessToken }, SESSION_MAX_AGE_SECONDS);
  store.set(
    SESSION_COOKIE,
    value,
    buildCookieOptions(SESSION_COOKIE_PATH, SESSION_MAX_AGE_SECONDS)
  );
}

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  const payload = await decryptPayload(store.get(SESSION_COOKIE)?.value);
  if (payload === null || !isNonEmptyString(payload.accessToken)) {
    return null;
  }
  return payload.accessToken;
}

export async function deleteSession(): Promise<void> {
  const store = await cookies();
  store.delete({ name: SESSION_COOKIE, path: SESSION_COOKIE_PATH });
}

export async function setOAuthState(value: OAuthState): Promise<void> {
  const store = await cookies();
  const encrypted = await encryptPayload(value, OAUTH_MAX_AGE_SECONDS);
  store.set(
    OAUTH_COOKIE,
    encrypted,
    buildCookieOptions(OAUTH_COOKIE_PATH, OAUTH_MAX_AGE_SECONDS)
  );
}

export function isMatchingState(
  stored: OAuthState | null,
  received: string | null
): boolean {
  return stored !== null && received !== null && stored.state === received;
}

export async function consumeOAuthState(
  receivedState: string | null
): Promise<OAuthState | null> {
  const store = await cookies();
  const payload = await decryptPayload(store.get(OAUTH_COOKIE)?.value);

  if (
    payload === null ||
    !isNonEmptyString(payload.state) ||
    !isNonEmptyString(payload.codeVerifier)
  ) {
    return null;
  }

  const stored = { state: payload.state, codeVerifier: payload.codeVerifier };
  if (!isMatchingState(stored, receivedState)) {
    return null;
  }

  store.delete({ name: OAUTH_COOKIE, path: OAUTH_COOKIE_PATH });
  return stored;
}
