import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { blendHex, getContrastRatio } from './color-contrast';
import {
  BRAND_SCOPE_PROPS,
  BRAND_THEME,
  PERSONA_THEMES,
  getPersonaDataProps,
  getThemeColors,
  type PersonaTheme,
  type ThemeColors,
} from './persona-theme';
import type { PersonaKey } from './personas';

const MIN_TEXT_CONTRAST = 4.5;
const SECONDARY_TEXT_ALPHA = 0.7;
const WHITE = '#FFFFFF';

const EXPECTED_THEMES: Record<PersonaKey, PersonaTheme> = {
  LEGEND: { color: '#F2B705', ink: '#2B1D00', tint: '#FFF6D6', onColor: '#2B1D00', icon: 'Crown' },
  GLOBAL: { color: '#1D4ED8', ink: '#0B1E5B', tint: '#E6EDFF', onColor: '#FFFFFF', icon: 'Globe' },
  CHAMPION: { color: '#E11D48', ink: '#5C0A1E', tint: '#FFE6EC', onColor: '#FFFFFF', icon: 'Trophy' },
  PODIUM: { color: '#C2560C', ink: '#4A1F03', tint: '#FFEEDC', onColor: '#FFFFFF', icon: 'Medal' },
  SHARPSHOOTER: { color: '#0F766E', ink: '#042F2C', tint: '#DDF5F1', onColor: '#FFFFFF', icon: 'Target' },
  TOP_TEN: { color: '#DB2777', ink: '#5A0C2F', tint: '#FFE4F1', onColor: '#FFFFFF', icon: 'ListOrdered' },
  BLITZSCALER: { color: '#5B47F5', ink: '#1B1840', tint: '#EEEBFF', onColor: '#FFFFFF', icon: 'Zap' },
  SERIAL: { color: '#15803D', ink: '#063A1A', tint: '#E1F7E8', onColor: '#FFFFFF', icon: 'Repeat' },
  CONVERSATION: { color: '#0EA5E9', ink: '#03263A', tint: '#E0F4FD', onColor: '#03263A', icon: 'MessageCircle' },
  STEADY: { color: '#4D7C0F', ink: '#1F3305', tint: '#EEF7DD', onColor: '#FFFFFF', icon: 'BrickWall' },
  ARCHITECT: { color: '#334155', ink: '#0F172A', tint: '#E8ECF2', onColor: '#FFFFFF', icon: 'DraftingCompass' },
  RISING: { color: '#FF6154', ink: '#4A120C', tint: '#FFEDEA', onColor: '#4A120C', icon: 'Sprout' },
};

const EXPECTED_BRAND: ThemeColors = {
  color: '#FF6154',
  ink: '#2A1210',
  tint: '#FFF3F0',
  onColor: '#2A1210',
};

const PERSONA_KEYS = Object.keys(EXPECTED_THEMES) as PersonaKey[];

const ALL_THEMES: [string, ThemeColors][] = [
  ['BRAND', BRAND_THEME],
  ...PERSONA_KEYS.map((key): [string, ThemeColors] => [key, PERSONA_THEMES[key]]),
];

const themeCss = readFileSync(
  path.join(process.cwd(), 'app/persona-theme.css'),
  'utf8',
);
const globalsCss = readFileSync(path.join(process.cwd(), 'app/globals.css'), 'utf8');

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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

const assertBlockMatchesTheme = (block: string, theme: ThemeColors): void => {
  assert.equal(getVariable(block, '--persona'), theme.color.toUpperCase());
  assert.equal(getVariable(block, '--persona-ink'), theme.ink.toUpperCase());
  assert.equal(getVariable(block, '--persona-tint'), theme.tint.toUpperCase());
  assert.equal(getVariable(block, '--persona-on'), theme.onColor.toUpperCase());
};

test('PERSONA_THEMES covers every persona key and matches the table', () => {
  assert.deepEqual(Object.keys(PERSONA_THEMES).sort(), [...PERSONA_KEYS].sort());
  assert.deepEqual(PERSONA_THEMES, EXPECTED_THEMES);
});

test('BRAND_THEME matches the table', () => {
  assert.deepEqual(BRAND_THEME, EXPECTED_BRAND);
});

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
  assert.equal(getThemeColors('SERIAL').color, '#15803D');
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
