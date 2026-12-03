import Link from 'next/link';

import CompareMakerCard from '@/components/CompareMakerCard';
import CompareShell from '@/components/CompareShell';
import {
  COMPARE_SIDES,
  getCompareHeading,
  getCompareRows,
  getCompareYearPath,
  type ComparePair,
} from '@/lib/compare';
import { selectPersona } from '@/lib/personas';
import { shouldShowYearTabs } from '@/lib/profile-view';
import type { PublicMaker } from '@/lib/public-profile';
import { getChipClass } from '@/lib/ui-styles';
import type { YearSummary } from '@/lib/year-summary';

type TCompareViewProps = {
  usernames: ComparePair<string>;
  makers: ComparePair<PublicMaker>;
  sharedYears: number[];
  year: number;
  summaries: ComparePair<YearSummary>;
};

const YEAR_PICKER_LABEL = 'Choose a year';

const CompareView = ({
  usernames,
  makers,
  sharedYears,
  year,
  summaries,
}: TCompareViewProps) => {
  const rows = getCompareRows(summaries.left, summaries.right);

  return (
    <CompareShell heading={getCompareHeading(usernames, year)}>
      {shouldShowYearTabs(sharedYears.length) && (
        <nav aria-label={YEAR_PICKER_LABEL} className='flex flex-wrap gap-2'>
          {sharedYears.map(sharedYear => {
            const isSelected = sharedYear === year;
            return (
              <Link
                key={sharedYear}
                href={getCompareYearPath(usernames.left, usernames.right, sharedYear)}
                aria-current={isSelected ? 'page' : undefined}
                scroll={false}
                className={getChipClass(isSelected)}
              >
                {sharedYear}
              </Link>
            );
          })}
        </nav>
      )}

      <div className='grid gap-4 sm:grid-cols-2 lg:gap-6'>
        {COMPARE_SIDES.map(side => (
          <CompareMakerCard
            key={side}
            side={side}
            username={usernames[side]}
            avatarUrl={makers[side].avatarUrl}
            persona={selectPersona(summaries[side])}
            rows={rows}
          />
        ))}
      </div>
    </CompareShell>
  );
};

export default CompareView;
