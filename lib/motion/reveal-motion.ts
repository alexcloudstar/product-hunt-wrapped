export const REVEAL_FLOOD_DURATION_MS = 700;

const REVEAL_FADE_DURATION_MS = 300;
const MS_PER_SECOND = 1000;

type TRevealTransitionKind = 'circle' | 'fade';

type TRevealTransition = { kind: TRevealTransitionKind; durationMs: number };

type TRevealFloodFrame = { scale: number; opacity: number };

export const REVEAL_FLOOD_SHOWN: TRevealFloodFrame = { scale: 1, opacity: 1 };

const REVEAL_FLOOD_START: Record<TRevealTransitionKind, TRevealFloodFrame> = {
  circle: { scale: 0, opacity: 1 },
  fade: { scale: 1, opacity: 0 },
};

export const getRevealTransition = (isReducedMotion: boolean): TRevealTransition =>
  isReducedMotion
    ? { kind: 'fade', durationMs: REVEAL_FADE_DURATION_MS }
    : { kind: 'circle', durationMs: REVEAL_FLOOD_DURATION_MS };

export const getRevealFloodStart = (kind: TRevealTransitionKind): TRevealFloodFrame =>
  REVEAL_FLOOD_START[kind];

export const toSeconds = (ms: number): number => ms / MS_PER_SECOND;
