import CompareShell from '@/components/CompareShell';
import {
  COMPARE_SIDES,
  getCompareTitle,
  getPendingLine,
  getWrappedYearsLine,
  type CompareState,
} from '@/lib/compare';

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
      <section className='rounded-[22px] border border-white/8 bg-white/4 p-6'>
        <h2 className='text-lg font-black'>
          {isPending ? PENDING_TITLE : NO_SHARED_YEAR_TITLE}
        </h2>
        <ul className='mt-3 flex flex-col gap-1.5'>
          {getLines(state).map(line => (
            <li key={line} className='text-sm font-bold text-white/70'>
              {line}
            </li>
          ))}
        </ul>
        <p className='mt-4 text-xs text-white/50'>
          {isPending ? PENDING_HINT : NO_SHARED_YEAR_HINT}
        </p>
      </section>
    </CompareShell>
  );
};

export default CompareNotReady;
