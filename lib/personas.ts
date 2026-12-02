import type { TUserData } from '@/app/actions/getUserData';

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
    desc: '2025 was just the beginning. The ecosystem is starting to notice.',
  },
};

export const NARRATIVES = [
  "You didn't just build, you dominated.",
  '2025: The year your roadmap met reality.',
  'The leaderboard is starting to recognize your name.',
  'A year of grit, shipping, and 5-star reviews.',
  "You turned 'Hello World' into a movement this year.",
  'Your 2025 stats are looking like a hockey stick growth curve.',
  "The ecosystem is louder because you're in it.",
  'Calculated moves. Relentless shipping.',
];

export const selectPersona = (data: TUserData | null) => {
  if (!data) return PERSONAS.NEWBIE;
  const user = data.data.viewer.user;
  const madePosts = user.madePosts.nodes ?? [];
  const totalVotes = madePosts.reduce((sum, p) => sum + (p.votesCount || 0), 0);
  const hunts = user.submittedPosts.totalCount || 0;
  const products = user.madePosts.totalCount || 0;
  const bestYearly = Math.min(...madePosts.map(p => p.yearlyRank || 9999));

  if (products > 3 && totalVotes > 2000 && bestYearly < 500)
    return PERSONAS.LEGEND;
  if (bestYearly < 1000) return PERSONAS.GLOBAL;
  if (products >= 5) return PERSONAS.SERIAL;
  if (totalVotes > 1000) return PERSONAS.BLITZSCALER;
  if (hunts > products && hunts > 5) return PERSONAS.HUNTER;
  if (user.votedPosts.totalCount > 100) return PERSONAS.PILLAR;
  if (products >= 1) return PERSONAS.ARCHITECT;
  return PERSONAS.NEWBIE;
};
