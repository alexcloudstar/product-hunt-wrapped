export const NO_RANK_LABEL = '-';
export const BEST_DAILY_RANK_LABEL = 'Best Daily Rank';
export const GLOBAL_YEARLY_RANK_LABEL = 'Global Yearly Rank';

type TRankedLaunch = {
  dailyRank: number | null;
  yearlyRank: number | null;
};

type TRankHeadline = {
  rank: string;
  label: string;
  secondaryRank: string | null;
};

const formatRank = (rank: number): string => `#${rank}`;

export const getRankHeadline = (launch: TRankedLaunch | null): TRankHeadline => {
  const dailyRank = launch?.dailyRank ?? null;
  const yearlyRank = launch?.yearlyRank ?? null;

  if (dailyRank !== null) {
    return {
      rank: formatRank(dailyRank),
      label: BEST_DAILY_RANK_LABEL,
      secondaryRank: yearlyRank === null ? null : formatRank(yearlyRank),
    };
  }

  return {
    rank: yearlyRank === null ? NO_RANK_LABEL : formatRank(yearlyRank),
    label: GLOBAL_YEARLY_RANK_LABEL,
    secondaryRank: null,
  };
};
