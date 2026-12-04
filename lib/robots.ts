import type { MetadataRoute } from 'next';

import { SITE_ROOT_PATH, toAbsoluteUrl } from './site-url';

const ALL_USER_AGENTS = '*';
const API_PATH = '/api/';
const SITEMAP_PATH = '/sitemap.xml';

export const getRobots = (siteUrl: URL): MetadataRoute.Robots => ({
  rules: { userAgent: ALL_USER_AGENTS, allow: SITE_ROOT_PATH, disallow: API_PATH },
  sitemap: toAbsoluteUrl(SITEMAP_PATH, siteUrl),
  host: siteUrl.origin,
});
