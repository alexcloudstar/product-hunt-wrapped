import { PH_TIME_ZONE } from './year';
import { getLaunchDate, type Launch } from './year-stats';

export type LaunchRhythm =
  | { kind: 'streak'; weeks: number }
  | { kind: 'months'; months: number };

export type LaunchRhythmCopy = { label: string; value: number; sub: string };

const MIN_RHYTHM_LAUNCHES = 2;
const MIN_STREAK_WEEKS = 2;
const MIN_RHYTHM_MONTHS = 2;
const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
const MONTHS_PER_YEAR = 12;
const MONDAY_WEEK_OFFSET_DAYS = 3;
const MONTH_INDEX_OFFSET = 1;
const NEXT_WEEK = 1;
const SINGLE_WEEK_RUN = 1;

const STREAK_COPY = { label: 'Longest streak', sub: 'weeks in a row' };
const MONTHS_COPY = { label: 'You launched in', sub: 'different months' };

type LocalDate = { year: number; month: number; day: number };

const localDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: PH_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

const readPart = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): number =>
  Number(parts.find((part) => part.type === type)?.value);

const toLocalDate = (launch: Launch): LocalDate => {
  const parts = localDateFormatter.formatToParts(new Date(getLaunchDate(launch)));
  return {
    year: readPart(parts, 'year'),
    month: readPart(parts, 'month'),
    day: readPart(parts, 'day'),
  };
};

const toWeekIndex = ({ year, month, day }: LocalDate): number => {
  const dayNumber = Date.UTC(year, month - MONTH_INDEX_OFFSET, day) / MS_PER_DAY;
  return Math.floor((dayNumber + MONDAY_WEEK_OFFSET_DAYS) / DAYS_PER_WEEK);
};

const toMonthIndex = ({ year, month }: LocalDate): number => year * MONTHS_PER_YEAR + month;

const getLongestWeekRun = (weeks: number[]): number => {
  const sorted = [...new Set(weeks)].sort((a, b) => a - b);
  let longest = 0;
  let current = 0;
  sorted.forEach((week, index) => {
    const isConsecutive = index > 0 && week - sorted[index - 1] === NEXT_WEEK;
    current = isConsecutive ? current + 1 : SINGLE_WEEK_RUN;
    longest = Math.max(longest, current);
  });
  return longest;
};

export function getLaunchRhythm(launches: Launch[]): LaunchRhythm | null {
  if (launches.length < MIN_RHYTHM_LAUNCHES) return null;

  const dates = launches.map(toLocalDate);
  const weeks = getLongestWeekRun(dates.map(toWeekIndex));
  if (weeks >= MIN_STREAK_WEEKS) return { kind: 'streak', weeks };

  const months = new Set(dates.map(toMonthIndex)).size;
  return months >= MIN_RHYTHM_MONTHS ? { kind: 'months', months } : null;
}

export function getLaunchRhythmCopy(rhythm: LaunchRhythm): LaunchRhythmCopy {
  return rhythm.kind === 'streak'
    ? { ...STREAK_COPY, value: rhythm.weeks }
    : { ...MONTHS_COPY, value: rhythm.months };
}
