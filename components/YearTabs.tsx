import { getChipClass } from '@/lib/ui-styles';

type TYearTabsProps = {
  years: number[];
  selectedYear: number;
  onSelect: (year: number) => void;
};

const YEAR_PICKER_LABEL = 'Choose a year';
const TAB_ROW_CLASS =
  'mb-3 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

const YearTabs = ({ years, selectedYear, onSelect }: TYearTabsProps) => (
  <div role='group' aria-label={YEAR_PICKER_LABEL} className={TAB_ROW_CLASS}>
    {years.map(year => {
      const isSelected = year === selectedYear;
      return (
        <button
          key={year}
          type='button'
          aria-pressed={isSelected}
          onClick={() => onSelect(year)}
          className={getChipClass(isSelected)}
        >
          {year}
        </button>
      );
    })}
  </div>
);

export default YearTabs;
