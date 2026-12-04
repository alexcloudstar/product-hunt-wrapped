import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { EM_DASH } from '@/test-support/test-helpers';

import {
  getBrandedTitle,
  getPageMetadata,
  getPageMetadataWithOwnImages,
  getRootLayoutMetadata,
  HOME_PAGE_METADATA,
  NOT_FOUND_METADATA,
  NOT_FOUND_TITLE,
  SITE_DESCRIPTION,
  SITE_HOME_TITLE,
  SITE_IMAGE_ALT,
  SITE_IMAGE_SIZE,
  SITE_IMAGE_TAGLINE,
  SITE_KEYWORDS,
  SITE_OPEN_GRAPH,
  SITE_OPEN_GRAPH_BASE,
  SITE_ROOT_TITLE,
  SITE_SHARE_DESCRIPTION,
  SITE_TITLE,
  SITE_TITLE_TEMPLATE,
  SITE_TWITTER,
  SITE_TWITTER_BASE,
} from './site-metadata';

const PAGE = {
  title: 'Leaderboard 2026',
  description: 'The top Product Hunt makers who launched in 2026.',
  url: '/leaderboard/2026',
};

const BRANDED_PAGE_TITLE = 'Leaderboard 2026 | PH Wrapped';

const SITE_COPY = [
  SITE_TITLE,
  SITE_HOME_TITLE,
  SITE_DESCRIPTION,
  SITE_SHARE_DESCRIPTION,
  SITE_IMAGE_ALT,
  SITE_IMAGE_TAGLINE,
  ...SITE_KEYWORDS,
];

describe('site copy', () => {
  it('titles the site with the wrap year', () => {
    assert.equal(SITE_TITLE, 'Product Hunt Wrapped 2026');
    assert.equal(SITE_HOME_TITLE, 'Product Hunt Wrapped 2026 | Your Maker Year in Review');
  });

  it('describes the visitor year as a story', () => {
    assert.equal(
      SITE_DESCRIPTION,
      'Your 2026 on Product Hunt as a story: launches, upvotes, best day, persona and global rank.',
    );
  });

  it('invites visitors in the share description instead of speaking as one maker', () => {
    assert.equal(
      SITE_SHARE_DESCRIPTION,
      'See your 2026 on Product Hunt: launches, upvotes, best day, persona and global rank.',
    );
    assert.equal(/\b(I|my|My)\b/.test(SITE_SHARE_DESCRIPTION), false);
  });

  it('keeps keywords about Product Hunt and drops unrelated ones', () => {
    assert.ok(SITE_KEYWORDS.includes('Product Hunt'));
    assert.ok(SITE_KEYWORDS.includes('Product Hunt Wrapped'));
    assert.ok(SITE_KEYWORDS.includes('Wrapped 2026'));
    for (const dropped of ['ShipFast', 'Tech Trends', 'Startup Data']) {
      assert.equal(SITE_KEYWORDS.includes(dropped), false);
    }
  });

  it('contains no em dash', () => {
    for (const copy of SITE_COPY) {
      assert.equal(copy.includes(EM_DASH), false, copy);
    }
  });
});

describe('site title template', () => {
  it('uses the home title as the default and brands child titles', () => {
    assert.deepEqual(SITE_ROOT_TITLE, {
      default: SITE_HOME_TITLE,
      template: '%s | PH Wrapped',
    });
    assert.equal(SITE_TITLE_TEMPLATE, '%s | PH Wrapped');
  });

  it('brands a title the same way the template does', () => {
    assert.equal(getBrandedTitle('Roadmap'), 'Roadmap | PH Wrapped');
  });
});

describe('site share image', () => {
  it('matches the open graph card size', () => {
    assert.deepEqual(SITE_IMAGE_SIZE, { width: 1200, height: 630 });
  });

  it('describes the image with the site title and tagline', () => {
    assert.equal(SITE_IMAGE_TAGLINE, 'Your maker year, ranked.');
    assert.equal(SITE_IMAGE_ALT, 'Product Hunt Wrapped 2026. Your maker year, ranked.');
  });
});

describe('site metadata bases', () => {
  it('keeps the site name, locale and type in the open graph base', () => {
    assert.deepEqual(SITE_OPEN_GRAPH_BASE, {
      siteName: 'PH Wrapped',
      locale: 'en_US',
      type: 'website',
    });
  });

  it('points the open graph image at the generated root image route', () => {
    assert.deepEqual(SITE_OPEN_GRAPH, {
      ...SITE_OPEN_GRAPH_BASE,
      images: [{ url: '/opengraph-image', ...SITE_IMAGE_SIZE, alt: SITE_IMAGE_ALT }],
    });
  });

  it('points the twitter image at the generated root image route', () => {
    assert.deepEqual(SITE_TWITTER_BASE, {
      card: 'summary_large_image',
      creator: '@alexcloudstar',
    });
    assert.deepEqual(SITE_TWITTER, {
      ...SITE_TWITTER_BASE,
      images: [{ url: '/twitter-image', ...SITE_IMAGE_SIZE, alt: SITE_IMAGE_ALT }],
    });
  });

  it('no longer references the static share image', () => {
    const serialized = JSON.stringify([SITE_OPEN_GRAPH, SITE_TWITTER]);
    assert.equal(serialized.includes('og-image.jpg'), false);
  });
});

describe('getRootLayoutMetadata', () => {
  const siteUrl = new URL('https://wrapped.example.com');
  const metadata = getRootLayoutMetadata(siteUrl);

  it('resolves relative metadata urls against the given site url', () => {
    assert.equal(metadata.metadataBase, siteUrl);
  });

  it('shares the site title and share description from the root', () => {
    assert.deepEqual(metadata.openGraph, {
      ...SITE_OPEN_GRAPH_BASE,
      title: SITE_TITLE,
      description: SITE_SHARE_DESCRIPTION,
      url: '/',
    });
    assert.deepEqual(metadata.twitter, {
      ...SITE_TWITTER_BASE,
      title: SITE_TITLE,
      description: SITE_SHARE_DESCRIPTION,
    });
  });

  it('sets no robots so 404 pages carry only the noindex Next adds', () => {
    assert.equal('robots' in metadata, false);
  });
});

describe('NOT_FOUND_METADATA', () => {
  it('titles unknown pages plainly so the template brands them', () => {
    assert.equal(NOT_FOUND_TITLE, 'Page not found');
    assert.deepEqual(NOT_FOUND_METADATA, { title: NOT_FOUND_TITLE });
  });
});

describe('HOME_PAGE_METADATA', () => {
  it('sets the home page canonical to the site root', () => {
    assert.deepEqual(HOME_PAGE_METADATA, { alternates: { canonical: '/' } });
  });
});

describe('getPageMetadata', () => {
  it('leaves the tab title to the template and brands the social titles', () => {
    assert.deepEqual(getPageMetadata(PAGE), {
      title: PAGE.title,
      description: PAGE.description,
      alternates: { canonical: PAGE.url },
      openGraph: {
        ...SITE_OPEN_GRAPH,
        title: BRANDED_PAGE_TITLE,
        description: PAGE.description,
        url: PAGE.url,
      },
      twitter: { ...SITE_TWITTER, title: BRANDED_PAGE_TITLE, description: PAGE.description },
    });
  });

  it('brands the roadmap without repeating the brand in the tab title', () => {
    const metadata = getPageMetadata({
      title: 'Roadmap',
      description: 'What is coming next.',
      url: '/roadmap',
    });
    assert.equal(metadata.title, 'Roadmap');
    assert.equal(metadata.openGraph.title, 'Roadmap | PH Wrapped');
    assert.equal(metadata.twitter.title, 'Roadmap | PH Wrapped');
    assert.deepEqual(metadata.alternates, { canonical: '/roadmap' });
  });
});

describe('getPageMetadataWithOwnImages', () => {
  it('keeps the site name and locale but leaves images to the route', () => {
    assert.deepEqual(getPageMetadataWithOwnImages(PAGE), {
      title: PAGE.title,
      description: PAGE.description,
      alternates: { canonical: PAGE.url },
      openGraph: {
        ...SITE_OPEN_GRAPH_BASE,
        title: BRANDED_PAGE_TITLE,
        description: PAGE.description,
        url: PAGE.url,
      },
      twitter: { ...SITE_TWITTER_BASE, title: BRANDED_PAGE_TITLE, description: PAGE.description },
    });
  });
});
