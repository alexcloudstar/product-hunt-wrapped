import CompareShell from '@/components/CompareShell';
import {
  COMPARE_SIDES,
  getCompareTitle,
  getPendingLine,
  getWrappedYearsLine,
  type CompareState,
} from '@/lib/compare';
import { SECONDARY_TEXT_CLASS } from '@/lib/profile-styles';
import { CARD_CLASS } from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';

type NotReadyState = Exclude<CompareState, { status: 'ready' }>;

type TCompareNotReadyProps = {
  state: NotReadyState;
};

const PENDING_TITLE = 'Not ready to compare yet';
const PENDING_HINT =
  'Send them this link. It fills in once they wrap their year and make their page public.';
const NO_SHARED_YEAR_TITLE = 'No year in common yet';
const NO_SHARED_YEAR_HINT = 'Once you both have the same year wrapped, it shows up here.';

const getLines = (state: NotReadyState): string[] => {
  if (state.status === 'pending') return state.pendingUsernames.map(getPendingLine);
  return COMPARE_SIDES.map(side =>
    getWrappedYearsLine(
      state.usernames[side],
      state.makers[side].years.map(summary => summary.year)
    )
  );
};

const CompareNotReady = ({ state }: TCompareNotReadyProps) => {
  const isPending = state.status === 'pending';

  return (
    <CompareShell heading={getCompareTitle(state.usernames)}>
      <section className={cn(CARD_CLASS, 'p-6')}>
        <h2 className='text-lg font-black'>
          {isPending ? PENDING_TITLE : NO_SHARED_YEAR_TITLE}
        </h2>
        <ul className='mt-3 flex flex-col gap-1.5'>
          {getLines(state).map(line => (
            <li key={line} className={cn('text-sm font-bold', SECONDARY_TEXT_CLASS)}>
              {line}
            </li>
          ))}
        </ul>
        <p className={cn('mt-4 text-xs', SECONDARY_TEXT_CLASS)}>
          {isPending ? PENDING_HINT : NO_SHARED_YEAR_HINT}
        </p>
      </section>
    </CompareShell>
  );
};

export default CompareNotReady;
