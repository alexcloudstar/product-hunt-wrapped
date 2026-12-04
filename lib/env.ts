import 'server-only';

const PH_CLIENT_ID_VAR = 'PH_CLIENT_ID';
const PH_CLIENT_SECRET_VAR = 'PH_CLIENT_SECRET';
const APP_URL_VAR = 'APP_URL';
const SESSION_SECRET_VAR = 'SESSION_SECRET';
const ROADMAP_HASH_SECRET_VAR = 'ROADMAP_HASH_SECRET';
const SECRET_KEY_BYTES = 32;
const SECRET_KEY_ENCODING = 'base64';

type TEnv = {
  phClientId: string;
  phClientSecret: string;
  appOrigin: string;
  sessionKey: Uint8Array;
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env var: ${name}`);
  }
  return value;
}

function decodeSecretKey(name: string, value: string): Uint8Array {
  const key = new Uint8Array(Buffer.from(value, SECRET_KEY_ENCODING));
  if (key.length !== SECRET_KEY_BYTES) {
    throw new Error(`${name} must decode to ${SECRET_KEY_BYTES} bytes`);
  }
  return key;
}

export function getEnv(): TEnv {
  const phClientId = requireEnv(PH_CLIENT_ID_VAR);
  const phClientSecret = requireEnv(PH_CLIENT_SECRET_VAR);
  const appOrigin = new URL(requireEnv(APP_URL_VAR)).origin;
  const sessionKey = decodeSecretKey(SESSION_SECRET_VAR, requireEnv(SESSION_SECRET_VAR));

  return { phClientId, phClientSecret, appOrigin, sessionKey };
}

export function getRoadmapHashKey(): Uint8Array {
  const roadmapSecret = process.env[ROADMAP_HASH_SECRET_VAR];
  if (roadmapSecret) {
    return decodeSecretKey(ROADMAP_HASH_SECRET_VAR, roadmapSecret);
  }

  const sessionSecret = process.env[SESSION_SECRET_VAR];
  if (sessionSecret) {
    return decodeSecretKey(SESSION_SECRET_VAR, sessionSecret);
  }

  throw new Error(`Missing env var: ${ROADMAP_HASH_SECRET_VAR} or ${SESSION_SECRET_VAR}`);
}
