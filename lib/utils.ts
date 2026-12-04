import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const THEME_FONT_SIZES = [
  'stat',
  'rank',
  'display',
  'card-stat',
  'card-stat-long',
  'hero',
  'fine',
  'micro',
  'caption',
  'label',
  'control',
  'heading',
  'page-title',
  'page-title-fixed',
  'goal-headline',
  'reveal-name',
];
const THEME_LEADINGS = ['hero', 'headline', 'title'];
const THEME_TRACKINGS = ['caps', 'kicker', 'eyebrow'];
const THEME_RADII = ['upvote', 'card', 'tile'];
const THEME_SHADOWS = ['card'];
const THEME_SPACINGS = [
  'safe-bottom',
  'safe-bottom-loose',
  'slide-gap',
  'slide-section',
  'slide-list',
  'slide-note',
  'card-actions',
  'card-pad',
  'final-card',
  'flood',
  'flood-top',
];
const THEME_BREAKPOINTS = ['xs'];

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: THEME_FONT_SIZES,
      leading: THEME_LEADINGS,
      tracking: THEME_TRACKINGS,
      radius: THEME_RADII,
      shadow: THEME_SHADOWS,
      spacing: THEME_SPACINGS,
      breakpoint: THEME_BREAKPOINTS,
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
