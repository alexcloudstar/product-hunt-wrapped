import { PH_ORANGE } from '@/lib/brand';
import type { TPersonaKey } from '@/lib/personas';

export type TPersonaIconName =
  | 'Crown'
  | 'Globe'
  | 'Trophy'
  | 'Medal'
  | 'Target'
  | 'ListOrdered'
  | 'Zap'
  | 'Repeat'
  | 'MessageCircle'
  | 'BrickWall'
  | 'DraftingCompass'
  | 'Sprout';

export type TThemeColors = {
  color: string;
  ink: string;
  tint: string;
  onColor: string;
};

type TPersonaTheme = TThemeColors & { icon: TPersonaIconName };

export const PERSONA_THEMES: Record<TPersonaKey, TPersonaTheme> = {
  LEGEND: { color: '#F2B705', ink: '#2B1D00', tint: '#FFF6D6', onColor: '#2B1D00', icon: 'Crown' },
  GLOBAL: { color: '#1D4ED8', ink: '#0B1E5B', tint: '#E6EDFF', onColor: '#FFFFFF', icon: 'Globe' },
  CHAMPION: {
    color: '#E11D48',
    ink: '#5C0A1E',
    tint: '#FFE6EC',
    onColor: '#FFFFFF',
    icon: 'Trophy',
  },
  PODIUM: { color: '#C2560C', ink: '#4A1F03', tint: '#FFEEDC', onColor: '#FFFFFF', icon: 'Medal' },
  SHARPSHOOTER: {
    color: '#0F766E',
    ink: '#042F2C',
    tint: '#DDF5F1',
    onColor: '#FFFFFF',
    icon: 'Target',
  },
  TOP_TEN: {
    color: '#DB2777',
    ink: '#5A0C2F',
    tint: '#FFE4F1',
    onColor: '#FFFFFF',
    icon: 'ListOrdered',
  },
  BLITZSCALER: {
    color: '#5B47F5',
    ink: '#1B1840',
    tint: '#EEEBFF',
    onColor: '#FFFFFF',
    icon: 'Zap',
  },
  SERIAL: { color: '#15803D', ink: '#063A1A', tint: '#E1F7E8', onColor: '#FFFFFF', icon: 'Repeat' },
  CONVERSATION: {
    color: '#0EA5E9',
    ink: '#03263A',
    tint: '#E0F4FD',
    onColor: '#03263A',
    icon: 'MessageCircle',
  },
  STEADY: {
    color: '#4D7C0F',
    ink: '#1F3305',
    tint: '#EEF7DD',
    onColor: '#FFFFFF',
    icon: 'BrickWall',
  },
  ARCHITECT: {
    color: '#334155',
    ink: '#0F172A',
    tint: '#E8ECF2',
    onColor: '#FFFFFF',
    icon: 'DraftingCompass',
  },
  RISING: { color: PH_ORANGE, ink: '#4A120C', tint: '#FFEDEA', onColor: '#4A120C', icon: 'Sprout' },
};

export const BRAND_THEME: TThemeColors = {
  color: PH_ORANGE,
  ink: '#2A1210',
  tint: '#FFF3F0',
  onColor: '#2A1210',
};

export const getThemeColors = (key: TPersonaKey | null): TThemeColors =>
  key === null ? BRAND_THEME : PERSONA_THEMES[key];

export const BRAND_SCOPE_PROPS = { 'data-persona': 'BRAND' } as const;

export const getPersonaDataProps = (key: TPersonaKey | null): { 'data-persona'?: TPersonaKey } =>
  key === null ? {} : { 'data-persona': key };
