import { getChipClass } from '@/lib/styles/ui-styles';

type TYearTabsProps = {
  years: number[];
  selectedYear: number;
  onSelect: (year: number) => void;
};

const YEAR_PICKER_LABEL = 'Choose a year';
const TAB_ROW_CLASS = 'mb-4 flex gap-2 overflow-x-auto scrollbar-none';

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
