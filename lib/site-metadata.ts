import type { Metadata } from 'next';

import { WRAP_YEAR } from './year';

type OpenGraphMetadata = NonNullable<Metadata['openGraph']>;
type TwitterMetadata = NonNullable<Metadata['twitter']>;

type PageMetadataInput = {
  title: string;
  description: string;
  url: string;
};

type PageMetadata = {
  title: string;
  description: string;
  openGraph: OpenGraphMetadata;
  twitter: TwitterMetadata;
};

export const SITE_TITLE = `Product Hunt Wrapped ${WRAP_YEAR}`;

const SITE_NAME = 'PH Wrapped';
const SITE_LOCALE = 'en_US';
const SITE_CREATOR = '@alexcloudstar';
const SITE_OG_IMAGE_PATH = '/og-image.jpg';
const SITE_OG_IMAGE_SIZE = { width: 1200, height: 630 };
const LARGE_IMAGE_CARD = 'summary_large_image';

export const SITE_OPEN_GRAPH_BASE = {
  siteName: SITE_NAME,
  locale: SITE_LOCALE,
  type: 'website',
} satisfies OpenGraphMetadata;

export const SITE_OPEN_GRAPH = {
  ...SITE_OPEN_GRAPH_BASE,
  images: [{ url: SITE_OG_IMAGE_PATH, ...SITE_OG_IMAGE_SIZE, alt: `${SITE_TITLE} Dashboard` }],
} satisfies OpenGraphMetadata;

export const SITE_TWITTER_BASE = {
  card: LARGE_IMAGE_CARD,
  creator: SITE_CREATOR,
} satisfies TwitterMetadata;

export const SITE_TWITTER = {
  ...SITE_TWITTER_BASE,
  images: [SITE_OG_IMAGE_PATH],
} satisfies TwitterMetadata;

export const getPageMetadata = ({ title, description, url }: PageMetadataInput): PageMetadata => ({
  title,
  description,
  openGraph: { ...SITE_OPEN_GRAPH, title, description, url },
  twitter: { ...SITE_TWITTER, title, description },
});

export const getPageMetadataWithOwnImages = ({
  title,
  description,
  url,
}: PageMetadataInput): PageMetadata => ({
  title,
  description,
  openGraph: { ...SITE_OPEN_GRAPH_BASE, title, description, url },
  twitter: { ...SITE_TWITTER_BASE, title, description },
});
