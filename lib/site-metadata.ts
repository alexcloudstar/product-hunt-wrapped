import type { Metadata } from 'next';

import { SITE_ROOT_PATH } from './site-url';
import { WRAP_YEAR } from './year';

type TOpenGraphMetadata = NonNullable<Metadata['openGraph']>;
type TTwitterMetadata = NonNullable<Metadata['twitter']>;

type TPageMetadataInput = {
  title: string;
  description: string;
  url: string;
};

type TPageMetadata = {
  title: string;
  description: string;
  alternates: { canonical: string };
  openGraph: TOpenGraphMetadata;
  twitter: TTwitterMetadata;
};

const SITE_NAME = 'PH Wrapped';
const SITE_LOCALE = 'en_US';
const SITE_CREATOR = '@alexcloudstar';
const SITE_AUTHOR = 'Alex Cloudstar';
const LARGE_IMAGE_CARD = 'summary_large_image';
const TITLE_PLACEHOLDER = '%s';
const SITE_OG_IMAGE_ROUTE = '/opengraph-image';
const SITE_TWITTER_IMAGE_ROUTE = '/twitter-image';
const SITE_STATS_SUMMARY = 'launches, upvotes, best day, persona and global rank';

export const SITE_TITLE = `Product Hunt Wrapped ${WRAP_YEAR}`;
export const SITE_HOME_TITLE = `${SITE_TITLE} | Your Maker Year in Review`;
export const SITE_TITLE_TEMPLATE = `${TITLE_PLACEHOLDER} | ${SITE_NAME}`;
export const SITE_DESCRIPTION = `Your ${WRAP_YEAR} on Product Hunt as a story: ${SITE_STATS_SUMMARY}.`;
export const SITE_SHARE_DESCRIPTION = `See your ${WRAP_YEAR} on Product Hunt: ${SITE_STATS_SUMMARY}.`;
export const SITE_KEYWORDS: string[] = [
  'Product Hunt',
  'Product Hunt Wrapped',
  `Product Hunt Wrapped ${WRAP_YEAR}`,
  `Wrapped ${WRAP_YEAR}`,
  'Maker Stats',
  'Product Hunt Leaderboard',
];

export const SITE_ROOT_TITLE = {
  default: SITE_HOME_TITLE,
  template: SITE_TITLE_TEMPLATE,
} satisfies Metadata['title'];

export const SITE_IMAGE_SIZE = { width: 1200, height: 630 };
export const SITE_IMAGE_TAGLINE = 'Your maker year, ranked.';
export const SITE_IMAGE_ALT = `${SITE_TITLE}. ${SITE_IMAGE_TAGLINE}`;

export const NOT_FOUND_TITLE = 'Page not found';

export const NOT_FOUND_METADATA = { title: NOT_FOUND_TITLE } satisfies Metadata;

export const HOME_PAGE_METADATA = {
  alternates: { canonical: SITE_ROOT_PATH },
} satisfies Metadata;

export const getBrandedTitle = (title: string): string =>
  SITE_TITLE_TEMPLATE.replace(TITLE_PLACEHOLDER, title);

export const SITE_OPEN_GRAPH_BASE = {
  siteName: SITE_NAME,
  locale: SITE_LOCALE,
  type: 'website',
} satisfies TOpenGraphMetadata;

export const SITE_OPEN_GRAPH = {
  ...SITE_OPEN_GRAPH_BASE,
  images: [{ url: SITE_OG_IMAGE_ROUTE, ...SITE_IMAGE_SIZE, alt: SITE_IMAGE_ALT }],
} satisfies TOpenGraphMetadata;

export const SITE_TWITTER_BASE = {
  card: LARGE_IMAGE_CARD,
  creator: SITE_CREATOR,
} satisfies TTwitterMetadata;

export const SITE_TWITTER = {
  ...SITE_TWITTER_BASE,
  images: [{ url: SITE_TWITTER_IMAGE_ROUTE, ...SITE_IMAGE_SIZE, alt: SITE_IMAGE_ALT }],
} satisfies TTwitterMetadata;

export const getRootLayoutMetadata = (siteUrl: URL): Metadata => ({
  metadataBase: siteUrl,
  title: SITE_ROOT_TITLE,
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: SITE_AUTHOR }],
  openGraph: {
    ...SITE_OPEN_GRAPH_BASE,
    title: SITE_TITLE,
    description: SITE_SHARE_DESCRIPTION,
    url: SITE_ROOT_PATH,
  },
  twitter: {
    ...SITE_TWITTER_BASE,
    title: SITE_TITLE,
    description: SITE_SHARE_DESCRIPTION,
  },
});

export const getPageMetadata = ({ title, description, url }: TPageMetadataInput): TPageMetadata => {
  const brandedTitle = getBrandedTitle(title);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...SITE_OPEN_GRAPH, title: brandedTitle, description, url },
    twitter: { ...SITE_TWITTER, title: brandedTitle, description },
  };
};

export const getPageMetadataWithOwnImages = ({
  title,
  description,
  url,
}: TPageMetadataInput): TPageMetadata => {
  const brandedTitle = getBrandedTitle(title);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...SITE_OPEN_GRAPH_BASE, title: brandedTitle, description, url },
    twitter: { ...SITE_TWITTER_BASE, title: brandedTitle, description },
  };
};
