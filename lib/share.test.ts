import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Persona } from './personas';
import {
  getPublicPageDescription,
  getPublicPageTitle,
  getShareText,
  getWrappedYearsLabel,
} from './share';

const EM_DASH_CODE_POINT = 0x2014;
const EM_DASH = String.fromCodePoint(EM_DASH_CODE_POINT);
const USERNAME = 'alex';
const YEAR = 2026;
const persona: Persona = {
  key: 'CHAMPION',
  name: 'The Day One Champion',
  desc: 'You took the top spot. The day was yours.',
};

describe('getShareText', () => {
  it('names the maker, persona and year', () => {
    assert.equal(
      getShareText(USERNAME, persona, YEAR),
      '@alex is The Day One Champion on Product Hunt Wrapped 2026'
    );
  });

  it('contains no em dash', () => {
    assert.equal(getShareText(USERNAME, persona, YEAR).includes(EM_DASH), false);
  });
});

describe('getPublicPageTitle', () => {
  it('names the maker', () => {
    assert.equal(getPublicPageTitle(USERNAME), "@alex's Product Hunt Wrapped");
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
