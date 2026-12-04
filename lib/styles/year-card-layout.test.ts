import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { toClasses } from '@/test-support/test-helpers';

import {
  getMobileVisibilityClass,
  getPastCardVariant,
  getStatVisibilityClass,
  getYearCardPaddingClass,
  getYearCardTitleClass,
  shouldRenderStat,
} from './year-card-layout';

describe('getMobileVisibilityClass', () => {
  it('lays out the card shown on mobile without a wrapper box', () => {
    assert.equal(getMobileVisibilityClass(true), 'contents');
  });

  it('hides a card on mobile and lays it out without a wrapper box on desktop', () => {
    assert.deepEqual(toClasses(getMobileVisibilityClass(false)), ['hidden', 'lg:contents']);
  });
});

describe('getPastCardVariant', () => {
  it('lets a compact past card grow to full below the desktop breakpoint', () => {
    assert.equal(getPastCardVariant('compact'), 'responsive');
  });

  it('keeps a full past card full', () => {
    assert.equal(getPastCardVariant('full'), 'full');
  });
});

describe('getYearCardPaddingClass', () => {
  it('pads compact and full cards differently', () => {
    assert.equal(getYearCardPaddingClass('compact'), 'p-5');
    assert.equal(getYearCardPaddingClass('full'), 'p-6');
  });

  it('pads a responsive card like full on mobile and like compact on desktop', () => {
    assert.deepEqual(toClasses(getYearCardPaddingClass('responsive')), ['p-6', 'lg:p-5']);
  });
});

describe('getYearCardTitleClass', () => {
  it('sizes compact and full titles differently', () => {
    assert.equal(getYearCardTitleClass('compact'), 'text-3xl');
    assert.deepEqual(toClasses(getYearCardTitleClass('full')), ['text-4xl', '@xl:text-5xl']);
  });

  it('shrinks a responsive title to the compact size on desktop', () => {
    const classes = toClasses(getYearCardTitleClass('responsive'));
    assert.ok(classes.includes('text-4xl'));
    assert.ok(classes.includes('lg:text-3xl'));
  });
});

describe('shouldRenderStat', () => {
  it('drops full-only stats from a compact card', () => {
    assert.equal(shouldRenderStat('compact', true), false);
    assert.equal(shouldRenderStat('compact', false), true);
  });

  it('keeps full-only stats on full and responsive cards', () => {
    assert.equal(shouldRenderStat('full', true), true);
    assert.equal(shouldRenderStat('responsive', true), true);
  });
});

describe('getStatVisibilityClass', () => {
  it('hides a full-only stat on desktop for a responsive card only', () => {
    assert.equal(getStatVisibilityClass('responsive', true), 'lg:hidden');
    assert.equal(getStatVisibilityClass('responsive', false), undefined);
    assert.equal(getStatVisibilityClass('full', true), undefined);
    assert.equal(getStatVisibilityClass('compact', true), undefined);
  });
});
