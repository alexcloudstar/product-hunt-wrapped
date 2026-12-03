import { cn } from '@/lib/utils';

type TYearTabsProps = {
  years: number[];
  selectedYear: number;
  onSelect: (year: number) => void;
};

const YEAR_PICKER_LABEL = 'Choose a year';

const YearTabs = ({ years, selectedYear, onSelect }: TYearTabsProps) => (
  <div
    role='group'
    aria-label={YEAR_PICKER_LABEL}
    className='mb-3 flex gap-1.5 overflow-x-auto'
  >
    {years.map(year => {
      const isSelected = year === selectedYear;
      return (
        <button
          key={year}
          type='button'
          aria-pressed={isSelected}
          onClick={() => onSelect(year)}
          className={cn(
            'min-h-11 min-w-16 flex-1 shrink-0 rounded-full text-xs font-black transition-colors',
            isSelected ? 'bg-white text-black' : 'bg-white/5 text-white/50'
          )}
        >
          {year}
        </button>
      );
    })}
  </div>
);

export default YearTabs;
