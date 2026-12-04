import type { PersonaKey } from './personas';
import { SLIDE } from './story-state';
import type { Trend } from './year-compare';

export type SlideSurface = 'headline' | 'page' | 'persona';

type StoryPersonaInput = {
  slides: string[];
  step: number;
  personaKey: PersonaKey;
};

const SLIDE_SURFACE_CLASS: Record<SlideSurface, string> = {
  headline: 'bg-persona text-persona-on',
  page: 'bg-persona-tint text-persona-ink',
  persona: 'isolate bg-persona text-persona-on',
};

const HEADLINE_SLIDES: ReadonlySet<string> = new Set([
  SLIDE.summary,
  SLIDE.support,
  SLIDE.hunter,
  SLIDE.rhythm,
  SLIDE.votes,
  SLIDE.personaTrigger,
]);

const NOT_FOUND_INDEX = -1;
const LAUNCH_INITIAL_LENGTH = 1;

export const getLaunchInitial = (name: string): string => name.slice(0, LAUNCH_INITIAL_LENGTH);

export const getSlideSurfaceClass = (surface: SlideSurface): string =>
  SLIDE_SURFACE_CLASS[surface];

export const getSlideSurface = (slideType: string): SlideSurface => {
  if (slideType === SLIDE.personaReveal) return 'persona';
  return HEADLINE_SLIDES.has(slideType) ? 'headline' : 'page';
};

export const getStoryPersonaKey = ({
  slides,
  step,
  personaKey,
}: StoryPersonaInput): PersonaKey | null => {
  const revealStep = slides.indexOf(SLIDE.personaReveal);
  return revealStep !== NOT_FOUND_INDEX && step >= revealStep ? personaKey : null;
};

export const SLIDE_KICKER_CLASS = 'text-xs font-extrabold uppercase tracking-kicker';
export const PAGE_MUTED_TEXT_CLASS = 'text-persona-ink/70';
export const SLIDE_TITLE_CLASS =
  'font-extrabold leading-headline tracking-tighter text-balance break-words';
export const SLIDE_SPACER_CLASS = 'mb-slide-section';
export const SLIDE_GAP_CLASS = 'mb-slide-gap';

export const HIGHLIGHT_CLASS =
  'rounded-lg bg-persona px-2 text-persona-on box-decoration-clone';

export const LAUNCH_LOGO_CLASS =
  'inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-persona text-sm font-black uppercase text-persona-on';

export const MAKER_PILL_CLASS =
  'inline-flex items-center rounded-full bg-persona-tint px-2 py-0.5 text-label font-bold text-persona-ink';

export const SOLID_PILL_CLASS =
  'inline-flex items-center gap-1.5 rounded-full bg-persona px-3 py-1 text-label font-black uppercase tracking-wider text-persona-on';

export const OUTLINE_PILL_CLASS =
  'inline-flex items-center gap-2 rounded-full px-4 py-2 ring-1 ring-current';

export const PERSONA_NAME_CLASS =
  'text-reveal-name font-extrabold leading-none tracking-tighter text-balance';

export const RARITY_CHIP_CLASS =
  'inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-bold text-persona-ink';

export const REVEAL_FLOOD_LAYER_CLASS =
  'pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-ph';

export const REVEAL_FLOOD_CIRCLE_CLASS =
  'absolute left-1/2 top-flood-top size-flood -translate-x-1/2 -translate-y-1/2 rounded-full bg-persona';

export const STORY_PROGRESS_BAND_CLASS = 'flex shrink-0 gap-1.5 px-6 pt-6 pb-5';

export const STORY_SCROLL_AREA_CLASS =
  'flex-1 flex justify-center px-6 pb-safe-bottom overflow-y-auto touch-pan-y touch-pinch-zoom select-none';

export const STORY_ERROR_TEXT_CLASS = 'text-red-700';

export const STORY_TREND_TEXT_CLASS: Record<Trend, string> = {
  up: 'text-emerald-700',
  down: 'text-red-700',
  flat: 'text-persona-ink/70',
};
