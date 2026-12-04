import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { blendHex, getContrastRatio } from '@/test-support/color-contrast';
import type { TPersonaKey } from '@/lib/personas';

import {
  BRAND_SCOPE_PROPS,
  BRAND_THEME,
  PERSONA_THEMES,
  getPersonaDataProps,
  getThemeColors,
  type TThemeColors,
} from './persona-theme';

const MIN_TEXT_CONTRAST = 4.5;
const SECONDARY_TEXT_ALPHA = 0.7;
const WHITE = '#FFFFFF';

const PERSONA_KEYS = Object.keys(PERSONA_THEMES) as TPersonaKey[];

const ALL_THEMES: [string, TThemeColors][] = [
  ['BRAND', BRAND_THEME],
  ...PERSONA_KEYS.map((key): [string, TThemeColors] => [key, PERSONA_THEMES[key]]),
];

const themeCss = readFileSync(path.join(process.cwd(), 'app/persona-theme.css'), 'utf8');
const globalsCss = readFileSync(path.join(process.cwd(), 'app/globals.css'), 'utf8');

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getBlock = (selector: string): string => {
  const match = themeCss.match(new RegExp(`${escapeRegExp(selector)}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `missing css block ${selector}`);
  return match[1];
};

const getVariable = (block: string, name: string): string => {
  const match = block.match(new RegExp(`${escapeRegExp(name)}\\s*:\\s*([^;]+);`));
  assert.ok(match, `missing css variable ${name}`);
  return match[1].trim().toUpperCase();
};

const assertBlockMatchesTheme = (block: string, theme: TThemeColors): void => {
  assert.equal(getVariable(block, '--persona'), theme.color.toUpperCase());
  assert.equal(getVariable(block, '--persona-ink'), theme.ink.toUpperCase());
  assert.equal(getVariable(block, '--persona-tint'), theme.tint.toUpperCase());
  assert.equal(getVariable(block, '--persona-on'), theme.onColor.toUpperCase());
};

for (const [name, theme] of ALL_THEMES) {
  test(`${name} theme meets WCAG AA text contrast`, () => {
    const { color, ink, tint, onColor } = theme;
    const minimum = MIN_TEXT_CONTRAST;
    assert.ok(getContrastRatio(onColor, color) >= minimum, 'onColor on color');
    assert.ok(getContrastRatio(ink, tint) >= minimum, 'ink on tint');
    assert.ok(getContrastRatio(ink, WHITE) >= minimum, 'ink on white');
    assert.ok(
      getContrastRatio(blendHex(ink, tint, SECONDARY_TEXT_ALPHA), tint) >= minimum,
      'secondary ink on tint',
    );
    assert.ok(
      getContrastRatio(blendHex(ink, WHITE, SECONDARY_TEXT_ALPHA), WHITE) >= minimum,
      'secondary ink on white',
    );
  });
}

test('getThemeColors falls back to the brand theme for null', () => {
  assert.deepEqual(getThemeColors(null), BRAND_THEME);
  assert.deepEqual(getThemeColors('SERIAL'), PERSONA_THEMES.SERIAL);
});

test('getPersonaDataProps returns a data-persona attribute only for a persona', () => {
  assert.deepEqual(getPersonaDataProps(null), {});
  assert.deepEqual(getPersonaDataProps('LEGEND'), { 'data-persona': 'LEGEND' });
});

test('persona-theme.css :root holds the brand values', () => {
  assertBlockMatchesTheme(getBlock(':root'), BRAND_THEME);
});

test('persona-theme.css [data-persona=BRAND] resets a nested scope to the brand values', () => {
  assertBlockMatchesTheme(getBlock(`[data-persona='BRAND']`), BRAND_THEME);
});

test('BRAND_SCOPE_PROPS points a wrapper at the brand reset block', () => {
  assert.deepEqual(BRAND_SCOPE_PROPS, { 'data-persona': 'BRAND' });
});

for (const key of PERSONA_KEYS) {
  test(`persona-theme.css [data-persona=${key}] matches the theme map`, () => {
    assertBlockMatchesTheme(getBlock(`[data-persona='${key}']`), PERSONA_THEMES[key]);
  });
}

test('globals.css has no dark mode media query', () => {
  assert.ok(!globalsCss.includes('prefers-color-scheme'));
});
