import type { MetadataRoute } from 'next';

import { getRobots } from '@/lib/robots';
import { getSiteUrl } from '@/lib/site-url';

export default function robots(): MetadataRoute.Robots {
  return getRobots(getSiteUrl());
}
