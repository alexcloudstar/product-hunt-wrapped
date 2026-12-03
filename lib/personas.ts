import type { YearSummary } from './year-summary';

export type PersonaKey =
  | 'LEGEND'
  | 'GLOBAL'
  | 'CHAMPION'
  | 'PODIUM'
  | 'SHARPSHOOTER'
  | 'TOP_TEN'
  | 'BLITZSCALER'
  | 'SERIAL'
  | 'CONVERSATION'
  | 'STEADY'
  | 'ARCHITECT'
  | 'RISING';

export type Persona = { key: PersonaKey; name: string; desc: string };

const LEGEND_MAX_YEARLY_RANK_EXCLUSIVE = 100;
const LEGEND_MIN_NUMBER_ONES = 2;
const GLOBAL_MAX_YEARLY_RANK_EXCLUSIVE = 1000;
const CHAMPION_MIN_NUMBER_ONES = 1;
const PODIUM_MIN_DAILY_RANK = 2;
const PODIUM_MAX_DAILY_RANK = 3;
const TOP_TEN_MIN_DAILY_RANK = 4;
const TOP_TEN_MAX_DAILY_RANK = 10;
const SHARPSHOOTER_LAUNCHES = 1;
const BLITZSCALER_MIN_UPVOTES_EXCLUSIVE = 500;
const SERIAL_MIN_LAUNCHES = 3;
const CONVERSATION_MIN_COMMENTS = 100;
const STEADY_LAUNCHES = 2;
const ARCHITECT_MIN_LAUNCHES = 1;

const PERSONA_ARTICLE = 'The ';

const isRankBetween = (rank: number | null, min: number, max: number): boolean =>
  rank !== null && rank >= min && rank <= max;

const PERSONA_COPY: Record<Exclude<PersonaKey, 'RISING'>, { name: string; desc: string }> = {
  LEGEND: { name: 'The Industry Legend', desc: 'You define Product Hunt.' },
  GLOBAL: {
    name: 'The Global Contender',
    desc: 'Top 1000 of the whole year. Elite company.',
  },
  CHAMPION: {
    name: 'The Day One Champion',
    desc: 'You took the top spot. The day was yours.',
  },
  PODIUM: {
    name: 'The Podium Finisher',
    desc: 'So close to gold you could taste it.',
  },
  SHARPSHOOTER: { name: 'The Sharpshooter', desc: 'One shot, one hit.' },
  TOP_TEN: {
    name: 'The Top 10 Regular',
    desc: 'The front page knows your name.',
  },
  BLITZSCALER: {
    name: 'The Blitzscaler',
    desc: 'You ship fast and scale hard.',
  },
  SERIAL: {
    name: 'The Serial Maker',
    desc: "You don't launch once. You iterate.",
  },
  CONVERSATION: {
    name: 'The Conversation Starter',
    desc: 'Your launches get people talking.',
  },
  STEADY: { name: 'The Steady Shipper', desc: 'Two launches, zero excuses.' },
  ARCHITECT: {
    name: 'The Growth Architect',
    desc: 'Every launch is a lesson in execution.',
  },
};

const RISING_NAME = 'The Rising Star';

const buildPersona = (key: PersonaKey, year: number): Persona => {
  if (key === 'RISING') return { key, name: RISING_NAME, desc: `${year} was the warm-up.` };
  return { key, ...PERSONA_COPY[key] };
};

const matchPersonaKey = (summary: YearSummary): PersonaKey => {
  const { launches, upvotes, comments, numberOneCount, bestDailyRank, bestYearlyRank } = summary;

  if (
    numberOneCount >= LEGEND_MIN_NUMBER_ONES ||
    (bestYearlyRank !== null && bestYearlyRank < LEGEND_MAX_YEARLY_RANK_EXCLUSIVE)
  )
    return 'LEGEND';
  if (bestYearlyRank !== null && bestYearlyRank < GLOBAL_MAX_YEARLY_RANK_EXCLUSIVE)
    return 'GLOBAL';
  if (numberOneCount >= CHAMPION_MIN_NUMBER_ONES) return 'CHAMPION';
  if (isRankBetween(bestDailyRank, PODIUM_MIN_DAILY_RANK, PODIUM_MAX_DAILY_RANK))
    return 'PODIUM';
  const isTopTenDay = isRankBetween(bestDailyRank, TOP_TEN_MIN_DAILY_RANK, TOP_TEN_MAX_DAILY_RANK);
  if (isTopTenDay && launches === SHARPSHOOTER_LAUNCHES) return 'SHARPSHOOTER';
  if (isTopTenDay) return 'TOP_TEN';
  if (upvotes > BLITZSCALER_MIN_UPVOTES_EXCLUSIVE) return 'BLITZSCALER';
  if (launches >= SERIAL_MIN_LAUNCHES) return 'SERIAL';
  if (comments >= CONVERSATION_MIN_COMMENTS) return 'CONVERSATION';
  if (launches === STEADY_LAUNCHES) return 'STEADY';
  if (launches >= ARCHITECT_MIN_LAUNCHES) return 'ARCHITECT';
  return 'RISING';
};

export const selectPersona = (summary: YearSummary): Persona =>
  buildPersona(matchPersonaKey(summary), summary.year);

const buildNarratives = (year: number): Record<PersonaKey, string[]> => ({
  LEGEND: [
    "You didn't just build, you dominated.",
    'Some makers chase the leaderboard. You set it.',
  ],
  GLOBAL: [
    `You went up against all of ${year}. And held your own.`,
    'The whole year is your scoreboard now.',
  ],
  CHAMPION: [
    'One day this year, nobody launched better.',
    'You know exactly what the top spot feels like.',
  ],
  PODIUM: [
    'The leaderboard is starting to recognize your name.',
    'You saw the top from very, very close.',
  ],
  SHARPSHOOTER: [
    'Calculated moves. One clean shot.',
    "You didn't need a second try.",
  ],
  TOP_TEN: [
    'Front page, again and again.',
    'The top of the day keeps finding you.',
  ],
  BLITZSCALER: [
    `Your ${year} stats are looking like a hockey stick growth curve.`,
    "You didn't ask for attention. You took it.",
  ],
  SERIAL: [
    'Calculated moves. Relentless shipping.',
    "You turned 'Hello World' into a habit this year.",
  ],
  CONVERSATION: [
    "The ecosystem is louder because you're in it.",
    'Your comment section never slept.',
  ],
  STEADY: [
    'A year of grit, shipping, and 5-star reviews.',
    'Ship, learn, ship again.',
  ],
  ARCHITECT: [
    `${year}: The year your roadmap met reality.`,
    "You turned 'Hello World' into a launch this year.",
  ],
  RISING: [
    'Every maker on the leaderboard started right here.',
    `${year} was for watching. Next year is for shipping.`,
  ],
});

export const getNarrative = (key: PersonaKey, username: string, year: number): string => {
  const lines = buildNarratives(year)[key];
  return lines[username.length % lines.length];
};

export const getPersonaLabel = (persona: Pick<Persona, 'name'>): string =>
  persona.name.startsWith(PERSONA_ARTICLE)
    ? persona.name.slice(PERSONA_ARTICLE.length)
    : persona.name;
