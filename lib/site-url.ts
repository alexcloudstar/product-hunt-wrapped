export const DEFAULT_SITE_URL = 'https://product-hunt-wrapped.vercel.app';
export const SITE_ROOT_PATH = '/';

const PROTOCOL_PATTERN = /^https?:\/\//;
const TRAILING_SLASH_PATTERN = /\/$/;
const INVALID_SITE_URL_MESSAGE =
  'Invalid NEXT_PUBLIC_SITE_URL, falling back to the default site URL. Value:';

export function getSiteUrl(
  configuredUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL,
): URL {
  if (!configuredUrl) {
    return new URL(DEFAULT_SITE_URL);
  }
  try {
    return new URL(configuredUrl);
  } catch (error) {
    if (!(error instanceof TypeError)) {
      throw error;
    }
    console.error(INVALID_SITE_URL_MESSAGE, configuredUrl);
    return new URL(DEFAULT_SITE_URL);
  }
}

export function toAbsoluteUrl(path: string, siteUrl: URL = getSiteUrl()): string {
  return new URL(path, siteUrl).href;
}

export function toDisplayUrl(url: string): string {
  return url.replace(PROTOCOL_PATTERN, '').replace(TRAILING_SLASH_PATTERN, '');
}
