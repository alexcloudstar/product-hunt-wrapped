const countFormatter = new Intl.NumberFormat('en-US');
const SINGLE_COUNT = 1;
const RANK_PREFIX = '#';

export const NO_VALUE_LABEL = '-';

export const formatCount = (count: number): string => countFormatter.format(count);

export const formatRank = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `${RANK_PREFIX}${rank}`;

export const pluralize = (count: number, singular: string, plural: string): string =>
  Math.abs(count) === SINGLE_COUNT ? singular : plural;

export const formatCountWithNoun = (count: number, singular: string, plural: string): string =>
  `${formatCount(count)} ${pluralize(count, singular, plural)}`;
