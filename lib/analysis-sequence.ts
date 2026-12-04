import { SLIDE } from './story-state';

type TAnalysisLine = {
  atMs: number;
  text: string;
};

type TAnalysisSchedule = {
  lines: TAnalysisLine[];
  revealAtMs: number;
};

type TForwardAction = 'analyze' | 'next' | 'none';

type TForwardInput = {
  slideType: string;
  isAnalyzing: boolean;
};

type TBackInput = {
  step: number;
  isAnalyzing: boolean;
};

export const INITIAL_ANALYSIS_TEXT = 'Scanning API...';

export const ANALYSIS_LINES = [
  'Analyzing Vote Velocity...',
  'Cross-referencing Yearly Ranks...',
  'Synthesizing Community Impact...',
  'Identity Confirmed.',
];

const ANALYSIS_STEP_MS = 1200;
const ANALYSIS_REVEAL_DELAY_MS = 1000;
const FIRST_STEP = 0;

export function getAnalysisSchedule(): TAnalysisSchedule {
  const lines = ANALYSIS_LINES.map((text, i) => ({ atMs: i * ANALYSIS_STEP_MS, text }));
  const lastLineAtMs = lines[lines.length - 1].atMs;
  return { lines, revealAtMs: lastLineAtMs + ANALYSIS_REVEAL_DELAY_MS };
}

export function getForwardAction({ slideType, isAnalyzing }: TForwardInput): TForwardAction {
  if (isAnalyzing) return 'none';
  return slideType === SLIDE.personaTrigger ? 'analyze' : 'next';
}

export function canGoBack({ step, isAnalyzing }: TBackInput): boolean {
  return !isAnalyzing && step > FIRST_STEP;
}
