const PH_CLIENT_ID_VAR = 'PH_CLIENT_ID';
const PH_CLIENT_SECRET_VAR = 'PH_CLIENT_SECRET';
const APP_URL_VAR = 'APP_URL';
const SESSION_SECRET_VAR = 'SESSION_SECRET';
const SESSION_KEY_BYTES = 32;
const SESSION_KEY_ENCODING = 'base64';

type Env = {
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

export function getEnv(): Env {
  const phClientId = requireEnv(PH_CLIENT_ID_VAR);
  const phClientSecret = requireEnv(PH_CLIENT_SECRET_VAR);
  const appOrigin = new URL(requireEnv(APP_URL_VAR)).origin;
  const sessionKey = new Uint8Array(
    Buffer.from(requireEnv(SESSION_SECRET_VAR), SESSION_KEY_ENCODING)
  );

  if (sessionKey.length !== SESSION_KEY_BYTES) {
    throw new Error(`${SESSION_SECRET_VAR} must decode to ${SESSION_KEY_BYTES} bytes`);
  }

  return { phClientId, phClientSecret, appOrigin, sessionKey };
}
