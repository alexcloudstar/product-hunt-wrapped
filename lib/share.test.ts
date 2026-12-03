import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { WrapAccount } from './ph-response';
import type { Persona } from './personas';
import {
  getAvatarAlt,
  getGlobalRank,
  getIntentText,
  getPublicPageDescription,
  getPublicPageTitle,
  getPublicShareText,
  getResultText,
  getShareCardModel,
  getShareImageFileName,
  getShareLinkPath,
  getShareSheetText,
  getWrappedYearsLabel,
  type ShareCardInput,
} from './share';
import type { Launch } from './year-stats';

const EM_DASH_CODE_POINT = 0x2014;
const EM_DASH = String.fromCodePoint(EM_DASH_CODE_POINT);
const USERNAME = 'alex';
const YEAR = 2026;
const PUBLIC_URL = 'https://product-hunt-wrapped.vercel.app/@alex';
const SITE_ROOT_URL = 'https://product-hunt-wrapped.vercel.app/';
const CURRENT_YEAR_LAUNCH_DATE = '2026-06-15T12:00:00Z';
const PAST_YEAR_LAUNCH_DATE = '2025-06-15T12:00:00Z';
const persona: Persona = {
  key: 'CHAMPION',
  name: 'The Day One Champion',
  desc: 'You took the top spot. The day was yours.',
};
const LEADERBOARD_POSITION = { rank: 42, total: 1300 };
const NO_LAUNCH_STATS = { launchCount: 0, upvotesReceived: 0, bestDailyRank: null };

const buildCardInput = (overrides: Partial<ShareCardInput>): ShareCardInput => ({
  username: USERNAME,
  year: YEAR,
  persona,
  stats: { launchCount: 3, upvotesReceived: 1812, bestDailyRank: 4 },
  globalRank: LEADERBOARD_POSITION,
  linkUrl: PUBLIC_URL,
  ...overrides,
});

const buildLaunch = (featuredAt: string): Launch => ({
  id: 'launch',
  name: 'Launch',
  tagline: 'tagline',
  slug: 'launch',
  url: 'https://example.com',
  featuredAt,
  scheduledAt: null,
  createdAt: featuredAt,
  votesCount: 0,
  commentsCount: 0,
  dailyRank: null,
  weeklyRank: null,
  monthlyRank: null,
  yearlyRank: null,
});

const buildAccount = (overrides: Partial<WrapAccount>): WrapAccount => ({
  hasOptedOut: false,
  hasPublicPage: true,
  revealedYears: [],
  launchGoals: {},
  thumbnails: {},
  leaderboardPositions: {},
  personaRarity: {},
  ...overrides,
});

describe('getGlobalRank', () => {
  const account = buildAccount({ leaderboardPositions: { [YEAR]: LEADERBOARD_POSITION } });

  it('returns the leaderboard position for the year', () => {
    assert.deepEqual(
      getGlobalRank({ account, year: YEAR, isStatsRemoved: false }),
      LEADERBOARD_POSITION
    );
  });

  it('is null for a year without a position', () => {
    assert.equal(getGlobalRank({ account, year: YEAR - 1, isStatsRemoved: false }), null);
  });

  it('is null once the maker removed their stats', () => {
    assert.equal(getGlobalRank({ account, year: YEAR, isStatsRemoved: true }), null);
  });

  it('is null without an account', () => {
    assert.equal(getGlobalRank({ account: null, year: YEAR, isStatsRemoved: false }), null);
  });
});

describe('getShareCardModel', () => {
  it('puts the persona and maker identity on the card', () => {
    const model = getShareCardModel(buildCardInput({}));
    assert.equal(model.handle, '@alex');
    assert.equal(model.year, YEAR);
    assert.equal(model.personaName, persona.name);
    assert.equal(model.personaDesc, persona.desc);
  });

  it('leads with the leaderboard position, then best day and upvotes', () => {
    const model = getShareCardModel(buildCardInput({}));
    assert.deepEqual(model.rows, [
      { label: 'Global rank', value: '#42 of 1,300 makers' },
      { label: 'Best day', value: '#4' },
      { label: 'Upvotes', value: '1,812' },
    ]);
    assert.deepEqual(model.rankRow, model.rows[0]);
  });

  it('skips best day when there is a position but no daily rank', () => {
    const model = getShareCardModel(
      buildCardInput({ stats: { launchCount: 2, upvotesReceived: 50, bestDailyRank: null } })
    );
    assert.deepEqual(model.rows, [
      { label: 'Global rank', value: '#42 of 1,300 makers' },
      { label: 'Upvotes', value: '50' },
    ]);
  });

  it('falls back to best day without a leaderboard position', () => {
    const model = getShareCardModel(buildCardInput({ globalRank: null }));
    assert.deepEqual(model.rows, [
      { label: 'Best day', value: '#4' },
      { label: 'Upvotes', value: '1,812' },
    ]);
    assert.deepEqual(model.rankRow, { label: 'Best day', value: '#4' });
  });

  it('falls back to launches without any rank', () => {
    const model = getShareCardModel(
      buildCardInput({
        globalRank: null,
        stats: { launchCount: 3, upvotesReceived: 120, bestDailyRank: null },
      })
    );
    assert.deepEqual(model.rows, [
      { label: 'Launches', value: '3' },
      { label: 'Upvotes', value: '120' },
    ]);
    assert.equal(model.rankRow, null);
  });

  it('shows only launches for a maker with no launches', () => {
    const model = getShareCardModel(buildCardInput({ globalRank: null, stats: NO_LAUNCH_STATS }));
    assert.deepEqual(model.rows, [{ label: 'Launches', value: '0' }]);
  });

  it('never shows a dash value', () => {
    const inputs = [
      buildCardInput({}),
      buildCardInput({ globalRank: null }),
      buildCardInput({ globalRank: null, stats: NO_LAUNCH_STATS }),
    ];
    for (const input of inputs) {
      const values = getShareCardModel(input).rows.map((row) => row.value);
      assert.equal(values.includes('-'), false);
    }
  });

  it('shows the link without the protocol', () => {
    const model = getShareCardModel(buildCardInput({}));
    assert.equal(model.linkUrl, PUBLIC_URL);
    assert.equal(model.linkLabel, 'product-hunt-wrapped.vercel.app/@alex');
  });
});

describe('getResultText', () => {
  it('names persona, rank, year and link for a PH comment', () => {
    assert.equal(
      getResultText(getShareCardModel(buildCardInput({}))),
      'The Day One Champion · Global rank #42 of 1,300 makers · 2026 · product-hunt-wrapped.vercel.app/@alex'
    );
  });

  it('uses the best day fallback', () => {
    assert.equal(
      getResultText(getShareCardModel(buildCardInput({ globalRank: null }))),
      'The Day One Champion · Best day #4 · 2026 · product-hunt-wrapped.vercel.app/@alex'
    );
  });

  it('leaves the rank out when there is none', () => {
    const model = getShareCardModel(
      buildCardInput({ globalRank: null, linkUrl: SITE_ROOT_URL, stats: NO_LAUNCH_STATS })
    );
    assert.equal(getResultText(model), 'The Day One Champion · 2026 · product-hunt-wrapped.vercel.app');
  });

  it('contains no em dash', () => {
    assert.equal(getResultText(getShareCardModel(buildCardInput({}))).includes(EM_DASH), false);
  });
});

describe('getIntentText', () => {
  it('names the persona, year and rank without tagging a handle', () => {
    const text = getIntentText(getShareCardModel(buildCardInput({})));
    assert.equal(
      text,
      "I'm The Day One Champion on Product Hunt Wrapped 2026. Global rank: #42 of 1,300 makers."
    );
    assert.equal(text.includes('@'), false);
  });

  it('drops the rank sentence when there is no rank', () => {
    const model = getShareCardModel(
      buildCardInput({
        globalRank: null,
        stats: { launchCount: 2, upvotesReceived: 10, bestDailyRank: null },
      })
    );
    assert.equal(getIntentText(model), "I'm The Day One Champion on Product Hunt Wrapped 2026.");
  });
});

describe('getShareSheetText', () => {
  it('puts the link inside the text so apps that drop url keep it', () => {
    const model = getShareCardModel(buildCardInput({}));
    assert.equal(getShareSheetText(model), `${getIntentText(model)} ${PUBLIC_URL}`);
  });
});

describe('getShareImageFileName', () => {
  it('names the maker and year', () => {
    assert.equal(getShareImageFileName(USERNAME, YEAR), 'alex-wrapped-2026.png');
  });
});

describe('getShareLinkPath', () => {
  const baseInput = {
    username: USERNAME,
    launches: [buildLaunch(CURRENT_YEAR_LAUNCH_DATE)],
    revealedYears: [],
    currentYear: YEAR,
  };

  it('has no link without an account', () => {
    assert.equal(getShareLinkPath({ ...baseInput, account: null }), null);
  });

  it('has no link for an opted-out maker', () => {
    const account = buildAccount({ hasOptedOut: true, revealedYears: [YEAR] });
    assert.equal(getShareLinkPath({ ...baseInput, account }), null);
  });

  it('has no link without a public page', () => {
    const account = buildAccount({ hasPublicPage: false, revealedYears: [YEAR] });
    assert.equal(getShareLinkPath({ ...baseInput, account }), null);
  });

  it('has no link before the current year is revealed', () => {
    assert.equal(getShareLinkPath({ ...baseInput, account: buildAccount({}) }), null);
  });

  it('links the public page once the reveal succeeds in this session', () => {
    assert.equal(
      getShareLinkPath({ ...baseInput, account: buildAccount({}), revealedYears: [YEAR] }),
      '/@alex'
    );
  });

  it('links the public page when the year was revealed before', () => {
    const account = buildAccount({ revealedYears: [YEAR] });
    assert.equal(getShareLinkPath({ ...baseInput, account }), '/@alex');
  });

  it('links the public page for a past year without a reveal', () => {
    assert.equal(
      getShareLinkPath({
        ...baseInput,
        launches: [buildLaunch(PAST_YEAR_LAUNCH_DATE)],
        account: buildAccount({}),
      }),
      '/@alex'
    );
  });
});

describe('getPublicShareText', () => {
  it('names the maker, persona and year without tagging a handle', () => {
    const text = getPublicShareText(USERNAME, persona, YEAR);
    assert.equal(text, 'alex is The Day One Champion on Product Hunt Wrapped 2026');
    assert.equal(text.includes('@'), false);
  });

  it('contains no em dash', () => {
    assert.equal(getPublicShareText(USERNAME, persona, YEAR).includes(EM_DASH), false);
  });
});

describe('getPublicPageTitle', () => {
  it('names the maker', () => {
    assert.equal(getPublicPageTitle(USERNAME), '@alex on Product Hunt');
  });

  it('leaves the brand to the title template', () => {
    assert.equal(getPublicPageTitle(USERNAME).includes('Wrapped'), false);
  });

  it('contains no em dash', () => {
    assert.equal(getPublicPageTitle(USERNAME).includes(EM_DASH), false);
  });
});

describe('getPublicPageDescription', () => {
  it('names the persona and year', () => {
    assert.equal(
      getPublicPageDescription(persona, YEAR),
      'The Day One Champion on Product Hunt Wrapped 2026'
    );
  });
});

describe('getWrappedYearsLabel', () => {
  it('uses the singular for one year', () => {
    assert.equal(getWrappedYearsLabel(1), 'Wrapped 1 year');
  });

  it('uses the plural for several years', () => {
    assert.equal(getWrappedYearsLabel(3), 'Wrapped 3 years');
  });
});

describe('getAvatarAlt', () => {
  it('names whose avatar it is', () => {
    assert.equal(getAvatarAlt('@maker'), 'Avatar of @maker');
  });
});
