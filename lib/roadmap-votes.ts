export const VOTE_STORAGE_KEY = 'user_votes';

const IDEA_INDEX_DIGITS = 2;
const IDEA_INDEX_PAD = '0';

const isString = (value: unknown): value is string => typeof value === 'string';

export const parseStoredVotes = (saved: string | null): string[] => {
  if (!saved) return [];
  const parsed: unknown = JSON.parse(saved);
  return Array.isArray(parsed) ? parsed.filter(isString) : [];
};

export const addVotedId = (votedIds: string[], id: string): string[] =>
  votedIds.includes(id) ? votedIds : [...votedIds, id];

export const formatIdeaIndex = (index: number): string =>
  String(index + 1).padStart(IDEA_INDEX_DIGITS, IDEA_INDEX_PAD);
