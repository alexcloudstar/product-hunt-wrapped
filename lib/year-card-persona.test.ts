import { test } from 'node:test';
import assert from 'node:assert/strict';

import { BRAND_SCOPE_PROPS } from '@/lib/styles/persona-theme';

import type { TPersona } from './personas';
import {
  getSelectedYearPersona,
  getYearCardPersona,
  getYearCardScopeProps,
} from './year-card-persona';

const SERIAL_PERSONA: TPersona = {
  key: 'SERIAL',
  name: 'The Serial Launcher',
  desc: 'Ships often.',
};
const LEGEND_PERSONA: TPersona = { key: 'LEGEND', name: 'The Legend', desc: 'Top of the year.' };
const CURRENT_YEAR = 2026;
const PAST_YEAR = 2025;
const MISSING_YEAR = 2019;

test('a teased year hides its persona colour even when a persona exists', () => {
  assert.equal(getYearCardPersona({ persona: SERIAL_PERSONA, isTeased: true }), null);
});

test('a year without a persona has no persona colour', () => {
  assert.equal(getYearCardPersona({ persona: null, isTeased: false }), null);
});

test('a revealed year takes the colour of its persona', () => {
  assert.equal(getYearCardPersona({ persona: SERIAL_PERSONA, isTeased: false }), 'SERIAL');
});

const MODELS = [
  { summary: { year: CURRENT_YEAR }, persona: null, isTeased: true },
  { summary: { year: PAST_YEAR }, persona: LEGEND_PERSONA, isTeased: false },
];

test('the selected year picks the colour of that year', () => {
  assert.equal(getSelectedYearPersona(MODELS, PAST_YEAR), 'LEGEND');
});

test('a teased selected year falls back to the brand colour', () => {
  assert.equal(getSelectedYearPersona(MODELS, CURRENT_YEAR), null);
});

test('an unknown selected year falls back to the newest year like the year panel does', () => {
  assert.equal(getSelectedYearPersona(MODELS, MISSING_YEAR), null);
  assert.equal(getSelectedYearPersona(MODELS.slice(1), MISSING_YEAR), 'LEGEND');
});

test('no years means the brand colour', () => {
  assert.equal(getSelectedYearPersona([], CURRENT_YEAR), null);
});

test('a teased year card resets to the brand scope instead of inheriting the page persona', () => {
  assert.deepEqual(
    getYearCardScopeProps({ persona: SERIAL_PERSONA, isTeased: true }),
    BRAND_SCOPE_PROPS,
  );
});

test('a year card without a persona resets to the brand scope', () => {
  assert.deepEqual(getYearCardScopeProps({ persona: null, isTeased: false }), BRAND_SCOPE_PROPS);
});

test('a revealed year card scopes itself to its own persona', () => {
  assert.deepEqual(getYearCardScopeProps({ persona: SERIAL_PERSONA, isTeased: false }), {
    'data-persona': 'SERIAL',
  });
});
