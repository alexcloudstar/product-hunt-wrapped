import { WRAP_YEAR } from './year';

export const PERSONAS = {
  LEGEND: {
    name: 'The Industry Legend',
    desc: 'Top tier ranks and massive community trust. You define Product Hunt.',
  },
  BLITZSCALER: {
    name: 'The Blitzscaler',
    desc: 'You ship fast, scale hard, and dominate the daily leaderboards.',
  },
  GLOBAL: {
    name: 'The Global Contender',
    desc: 'Cracking the yearly top 1000 is a feat reserved for the elite.',
  },
  SERIAL: {
    name: 'The Serial Maker',
    desc: "You don't just launch; you iterate with surgical precision.",
  },
  PILLAR: {
    name: 'The Community Pillar',
    desc: 'High engagement, consistent support, and a bedrock of the ecosystem.',
  },
  HUNTER: {
    name: 'The Apex Hunter',
    desc: 'You have an eye for greatness, discovering the next big things.',
  },
  ARCHITECT: {
    name: 'The Growth Architect',
    desc: 'Every launch you touch is a masterclass in strategic execution.',
  },
  NEWBIE: {
    name: 'The Rising Star',
    desc: `${WRAP_YEAR} was just the beginning. The ecosystem is starting to notice.`,
  },
};

export type Persona = (typeof PERSONAS)[keyof typeof PERSONAS];

export const NARRATIVES = [
  "You didn't just build, you dominated.",
  `${WRAP_YEAR}: The year your roadmap met reality.`,
  'The leaderboard is starting to recognize your name.',
  'A year of grit, shipping, and 5-star reviews.',
  "You turned 'Hello World' into a movement this year.",
  `Your ${WRAP_YEAR} stats are looking like a hockey stick growth curve.`,
  "The ecosystem is louder because you're in it.",
  'Calculated moves. Relentless shipping.',
];

export type PersonaInput = {
  launches: number;
  upvotes: number;
  bestYearlyRank: number | null;
  hunted: number;
  supported: number;
};

const NO_RANK_FALLBACK = 9999;
const LEGEND_MIN_LAUNCHES = 3;
const LEGEND_MIN_UPVOTES = 2000;
const LEGEND_MAX_RANK_EXCLUSIVE = 500;
const GLOBAL_MAX_RANK_EXCLUSIVE = 1000;
const SERIAL_MIN_LAUNCHES = 5;
const BLITZSCALER_MIN_UPVOTES = 1000;
const HUNTER_MIN_HUNTED = 5;
const PILLAR_MIN_SUPPORTED = 100;
const ARCHITECT_MIN_LAUNCHES = 1;

export const selectPersona = (input: PersonaInput | null) => {
  if (!input) return PERSONAS.NEWBIE;
  const { launches, upvotes, hunted, supported } = input;
  const bestYearly = input.bestYearlyRank ?? NO_RANK_FALLBACK;

  if (
    launches > LEGEND_MIN_LAUNCHES &&
    upvotes > LEGEND_MIN_UPVOTES &&
    bestYearly < LEGEND_MAX_RANK_EXCLUSIVE
  )
    return PERSONAS.LEGEND;
  if (bestYearly < GLOBAL_MAX_RANK_EXCLUSIVE) return PERSONAS.GLOBAL;
  if (launches >= SERIAL_MIN_LAUNCHES) return PERSONAS.SERIAL;
  if (upvotes > BLITZSCALER_MIN_UPVOTES) return PERSONAS.BLITZSCALER;
  if (hunted > launches && hunted > HUNTER_MIN_HUNTED) return PERSONAS.HUNTER;
  if (supported > PILLAR_MIN_SUPPORTED) return PERSONAS.PILLAR;
  if (launches >= ARCHITECT_MIN_LAUNCHES) return PERSONAS.ARCHITECT;
  return PERSONAS.NEWBIE;
};
