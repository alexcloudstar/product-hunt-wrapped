type TSlideFrame = { x: string };

type TFadeUpFrame = { opacity: number; y: number };

type TLoadBarTransition = { duration: number; repeat?: number; ease?: 'linear' };

type TLoadBarAnimation = { animate: TSlideFrame; transition: TLoadBarTransition };

const LOAD_BAR_LOOP_SECONDS = 1.5;
const IDEA_ROW_RISE_PX = 20;

export const LOAD_BAR_START: TSlideFrame = { x: '-100%' };

const LOAD_BAR_LOOP: TLoadBarAnimation = {
  animate: { x: '100%' },
  transition: { repeat: Infinity, duration: LOAD_BAR_LOOP_SECONDS, ease: 'linear' },
};

const LOAD_BAR_PARKED: TLoadBarAnimation = {
  animate: { x: '0%' },
  transition: { duration: 0 },
};

export const IDEA_ROW_HIDDEN: TFadeUpFrame = { opacity: 0, y: IDEA_ROW_RISE_PX };

export const IDEA_ROW_SHOWN: TFadeUpFrame = { opacity: 1, y: 0 };

export const IDEA_ROW_VIEWPORT = { once: true };

export const getLoadBarAnimation = (isReducedMotion: boolean): TLoadBarAnimation =>
  isReducedMotion ? LOAD_BAR_PARKED : LOAD_BAR_LOOP;
