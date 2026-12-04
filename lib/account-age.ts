const MS_PER_DAY = 1000 * 60 * 60 * 24;
const DAYS_PER_YEAR = 365.25;
const DATE_LOCALE = 'en-US';
const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
};
const YEARS_LEAD = 'A';
const YEARS_UNIT = 'Year';
const YEARS_REST = 'Journey';
const DAYS_UNIT = 'Days';
const DAYS_REST = 'of Shipping';

export const VETERAN_MIN_YEARS = 3;

type TAccountAge = {
  years: number;
  totalDays: number;
  joinedDate: string;
  isVeteran: boolean;
};

type TAccountAgeHighlight = {
  lead: string | null;
  highlight: string;
  rest: string;
};

const dateFormatter = new Intl.DateTimeFormat(DATE_LOCALE, DATE_FORMAT_OPTIONS);

export const getAccountAge = (createdAt: string, now: Date = new Date()): TAccountAge => {
  const created = new Date(createdAt);
  const totalDays = Math.floor((now.getTime() - created.getTime()) / MS_PER_DAY);
  const years = Math.floor(totalDays / DAYS_PER_YEAR);
  return {
    years,
    totalDays,
    joinedDate: dateFormatter.format(created),
    isVeteran: years >= VETERAN_MIN_YEARS,
  };
};

export const getAccountAgeHighlight = ({ years, totalDays }: TAccountAge): TAccountAgeHighlight =>
  years > 0
    ? { lead: YEARS_LEAD, highlight: `${years} ${YEARS_UNIT}`, rest: YEARS_REST }
    : { lead: null, highlight: `${totalDays} ${DAYS_UNIT}`, rest: DAYS_REST };
