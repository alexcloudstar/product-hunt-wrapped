export const REVEAL_FLOOD_DURATION_MS = 700;

const REVEAL_FADE_DURATION_MS = 300;
const MS_PER_SECOND = 1000;

export type RevealTransitionKind = 'circle' | 'fade';

export type RevealTransition = { kind: RevealTransitionKind; durationMs: number };

export type RevealFloodFrame = { scale: number; opacity: number };

export const REVEAL_FLOOD_SHOWN: RevealFloodFrame = { scale: 1, opacity: 1 };

const REVEAL_FLOOD_START: Record<RevealTransitionKind, RevealFloodFrame> = {
  circle: { scale: 0, opacity: 1 },
  fade: { scale: 1, opacity: 0 },
};

export const getRevealTransition = (prefersReducedMotion: boolean): RevealTransition =>
  prefersReducedMotion
    ? { kind: 'fade', durationMs: REVEAL_FADE_DURATION_MS }
    : { kind: 'circle', durationMs: REVEAL_FLOOD_DURATION_MS };

export const getRevealFloodStart = (kind: RevealTransitionKind): RevealFloodFrame =>
  REVEAL_FLOOD_START[kind];

export const toSeconds = (ms: number): number => ms / MS_PER_SECOND;
