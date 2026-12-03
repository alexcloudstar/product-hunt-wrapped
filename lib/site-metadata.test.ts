import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  getPageMetadata,
  getPageMetadataWithOwnImages,
  SITE_OPEN_GRAPH,
  SITE_OPEN_GRAPH_BASE,
  SITE_TWITTER,
  SITE_TWITTER_BASE,
} from './site-metadata';

const PAGE = {
  title: 'PH Wrapped Leaderboard 2026',
  description: 'The top Product Hunt makers who launched in 2026.',
  url: '/leaderboard/2026',
};

describe('site metadata bases', () => {
  it('keeps the site name, locale and type in the open graph base', () => {
    assert.deepEqual(SITE_OPEN_GRAPH_BASE, {
      siteName: 'PH Wrapped',
      locale: 'en_US',
      type: 'website',
    });
  });

  it('adds the site image on top of the open graph base', () => {
    assert.deepEqual(SITE_OPEN_GRAPH, {
      ...SITE_OPEN_GRAPH_BASE,
      images: [
        {
          url: '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: 'Product Hunt Wrapped 2026 Dashboard',
        },
      ],
    });
  });

  it('adds the site image on top of the twitter base', () => {
    assert.deepEqual(SITE_TWITTER_BASE, {
      card: 'summary_large_image',
      creator: '@alexcloudstar',
    });
    assert.deepEqual(SITE_TWITTER, { ...SITE_TWITTER_BASE, images: ['/og-image.jpg'] });
  });
});

describe('getPageMetadata', () => {
  it('keeps the site image and name while setting the page title and url', () => {
    assert.deepEqual(getPageMetadata(PAGE), {
      title: PAGE.title,
      description: PAGE.description,
      openGraph: { ...SITE_OPEN_GRAPH, ...PAGE },
      twitter: { ...SITE_TWITTER, title: PAGE.title, description: PAGE.description },
    });
  });
});

describe('getPageMetadataWithOwnImages', () => {
  it('keeps the site name and locale but leaves images to the route', () => {
    assert.deepEqual(getPageMetadataWithOwnImages(PAGE), {
      title: PAGE.title,
      description: PAGE.description,
      openGraph: { ...SITE_OPEN_GRAPH_BASE, ...PAGE },
      twitter: { ...SITE_TWITTER_BASE, title: PAGE.title, description: PAGE.description },
    });
  });
});
