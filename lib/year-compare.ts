import { formatCount } from './format-count';
import { getPersonaShift, type PersonaShift } from './persona-shift';
import { getYearStats, type Launch, type YearStats } from './year-stats';

export type Trend = 'up' | 'down' | 'flat';

export const TREND_TEXT_CLASS: Record<Trend, string> = {
  up: 'text-emerald-400',
  down: 'text-red-400',
  flat: 'text-white/50',
};

export const COMPARE_MUTED_TEXT_CLASS = 'text-white/50';

export type MetricComparison = {
  label: string;
  value: string;
  change: string;
  trend: Trend;
};

export type YearComparison = {
  previousYear: number;
  launches: MetricComparison;
  upvotes: MetricComparison;
  numberOnes: MetricComparison;
  bestRank: MetricComparison;
  personaShift: PersonaShift | null;
};

export const MULTIPLIER_MIN_RATIO = 2;
const MULTIPLIER_DECIMALS = 1;
const PERCENT_FACTOR = 100;
const PREVIOUS_YEAR_OFFSET = 1;
const NO_VALUE_LABEL = '-';
const SAME_PREFIX = 'same';
const LAUNCH_UNITS = { singular: 'launch', plural: 'launches' };
const UPVOTE_UNITS = { singular: 'upvote', plural: 'upvotes' };
const NUMBER_ONE_UNITS = { singular: '#1 finish', plural: '#1 finishes' };
const PLACE_UNITS = { singular: 'place', plural: 'places' };
const METRIC_LABELS = {
  launches: 'Launches',
  upvotes: 'Upvotes',
  numberOnes: '#1 finishes',
  bestRank: 'Best day',
};
const RANK_CHANGES = {
  newlyRanked: 'newly ranked',
  unranked: 'unranked',
  noRank: 'no daily rank',
  sameRank: 'same best day',
};
const COMPARE_LINE_SEPARATOR = ' · ';

type Units = { singular: string; plural: string };

type Change = { change: string; trend: Trend };

const getTrend = (delta: number): Trend => {
  if (delta > 0) return 'up';
  if (delta < 0) return 'down';
  return 'flat';
};

const pickUnit = (amount: number, units: Units): string =>
  Math.abs(amount) === 1 ? units.singular : units.plural;

const formatSame = (units: Units): string => `${SAME_PREFIX} ${units.plural}`;

export function formatCountChange(
  delta: number,
  singular: string,
  plural: string
): string {
  const units = { singular, plural };
  if (delta === 0) return formatSame(units);
  const sign = delta > 0 ? '+' : '-';
  return `${sign}${formatCount(Math.abs(delta))} ${pickUnit(delta, units)}`;
}

const getUpvotesChange = (current: number, previous: number): Change => {
  if (previous === 0) {
    return {
      change: formatCountChange(current, UPVOTE_UNITS.singular, UPVOTE_UNITS.plural),
      trend: getTrend(current),
    };
  }

  const ratio = current / previous;
  if (ratio >= MULTIPLIER_MIN_RATIO) {
    const multiplier = Number(ratio.toFixed(MULTIPLIER_DECIMALS));
    return { change: `${multiplier}x ${UPVOTE_UNITS.plural}`, trend: 'up' };
  }

  const percent = Math.round((ratio - 1) * PERCENT_FACTOR);
  if (percent === 0) {
    return { change: formatSame(UPVOTE_UNITS), trend: 'flat' };
  }
  const sign = percent > 0 ? '+' : '';
  return {
    change: `${sign}${percent}% ${UPVOTE_UNITS.plural}`,
    trend: getTrend(percent),
  };
};

export function formatUpvotesChange(current: number, previous: number): string {
  return getUpvotesChange(current, previous).change;
}

const getRankChange = (current: number | null, previous: number | null): Change => {
  if (current === null && previous === null) {
    return { change: RANK_CHANGES.noRank, trend: 'flat' };
  }
  if (previous === null) return { change: RANK_CHANGES.newlyRanked, trend: 'up' };
  if (current === null) return { change: RANK_CHANGES.unranked, trend: 'down' };

  const placesGained = previous - current;
  if (placesGained === 0) return { change: RANK_CHANGES.sameRank, trend: 'flat' };
  const direction = placesGained > 0 ? 'up' : 'down';
  const places = Math.abs(placesGained);
  return {
    change: `${direction} ${places} ${pickUnit(places, PLACE_UNITS)}`,
    trend: direction,
  };
};

const formatRankValue = (rank: number | null): string =>
  rank === null ? NO_VALUE_LABEL : `#${rank}`;

const compareCounts = (
  label: string,
  units: Units,
  current: number,
  previous: number
): MetricComparison => ({
  label,
  value: formatCount(current),
  change: formatCountChange(current - previous, units.singular, units.plural),
  trend: getTrend(current - previous),
});

export function compareYears(
  current: YearStats,
  previous: YearStats
): YearComparison | null {
  if (previous.launchCount === 0) return null;

  const upvotesChange = getUpvotesChange(
    current.upvotesReceived,
    previous.upvotesReceived
  );
  const rankChange = getRankChange(current.bestDailyRank, previous.bestDailyRank);

  return {
    previousYear: previous.year,
    launches: compareCounts(
      METRIC_LABELS.launches,
      LAUNCH_UNITS,
      current.launchCount,
      previous.launchCount
    ),
    upvotes: {
      label: METRIC_LABELS.upvotes,
      value: formatCount(current.upvotesReceived),
      ...upvotesChange,
    },
    numberOnes: compareCounts(
      METRIC_LABELS.numberOnes,
      NUMBER_ONE_UNITS,
      current.numberOneCount,
      previous.numberOneCount
    ),
    bestRank: {
      label: METRIC_LABELS.bestRank,
      value: formatRankValue(current.bestDailyRank),
      ...rankChange,
    },
    personaShift: getPersonaShift(previous, current),
  };
}

export function compareToPreviousYear(
  launches: Launch[],
  stats: YearStats
): YearComparison | null {
  return compareYears(stats, getYearStats(launches, stats.year - PREVIOUS_YEAR_OFFSET));
}

export function getCompareLine(comparison: YearComparison): string {
  const changes = [comparison.launches.change, comparison.upvotes.change];
  return `${changes.join(COMPARE_LINE_SEPARATOR)} vs ${comparison.previousYear}`;
}

export function getHighlightMetrics(
  comparison: YearComparison
): MetricComparison[] {
  const hasRank =
    comparison.bestRank.value !== NO_VALUE_LABEL ||
    comparison.bestRank.trend !== 'flat';
  return [
    comparison.launches,
    comparison.upvotes,
    hasRank ? comparison.bestRank : comparison.numberOnes,
  ];
}
