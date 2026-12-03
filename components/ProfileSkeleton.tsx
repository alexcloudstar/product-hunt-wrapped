import type { ReactNode } from 'react';

import AccountActions from '@/components/AccountActions';
import { cn } from '@/lib/utils';

type TProfileSkeletonProps = {
  year: number;
  loginPath: string;
  action: ReactNode;
  loadError: string | null;
  onRetry: () => void;
};

const TRY_AGAIN_LABEL = 'Try again';
const LOADING_PROFILE_LABEL = 'Loading your profile';
const STAT_PLACEHOLDER_COUNT = 3;
const PULSE_CLASS = 'animate-pulse rounded-md bg-white/10';

const ProfileSkeleton = ({
  year,
  loginPath,
  action,
  loadError,
  onRetry,
}: TProfileSkeletonProps) => (
  <>
    {loadError === null && (
      <p role='status' className='sr-only'>
        {LOADING_PROFILE_LABEL}
      </p>
    )}
    <div className='contents lg:flex lg:flex-col lg:justify-between lg:gap-8'>
      <header
        aria-hidden='true'
        className='order-1 flex items-center gap-3 lg:order-none lg:flex-col lg:items-start lg:gap-3.5'
      >
        <div
          className={cn(PULSE_CLASS, 'size-12 shrink-0 rounded-full lg:size-16')}
        />
        <div className='flex min-w-0 flex-1 flex-col gap-2 lg:w-full'>
          <div className={cn(PULSE_CLASS, 'h-4 w-32 lg:h-6 lg:w-40')} />
          <div className={cn(PULSE_CLASS, 'h-3 w-20')} />
          <div className={cn(PULSE_CLASS, 'h-3 w-full max-w-48 lg:mt-3')} />
        </div>
      </header>

      <div className='order-3 flex flex-col items-center gap-1 lg:order-none lg:items-start'>
        <AccountActions
          loginPath={loginPath}
          canRemoveStats={false}
          className='lg:-ml-2 lg:items-start'
        />
      </div>
    </div>

    <section className='order-2 lg:order-none' aria-busy={loadError === null}>
      <div className='mb-3 flex lg:hidden'>
        <span className='min-h-11 min-w-16 flex-1 inline-flex items-center justify-center rounded-full bg-white text-xs font-black text-black'>
          {year}
        </span>
      </div>

      <article className='@container rounded-[22px] border border-[#FF6154]/40 bg-gradient-to-br from-[#FF6154]/25 to-[#FF6154]/5 p-5'>
        <h2 className='text-4xl font-black italic tracking-tighter leading-none @xl:text-5xl'>
          {year}
        </h2>
        <div aria-hidden='true'>
          <div className={cn(PULSE_CLASS, 'mt-5 h-14 w-24')} />
          <div className={cn(PULSE_CLASS, 'mt-2 h-2 w-20')} />
          <div className='my-4 grid grid-cols-3 gap-x-2 gap-y-4'>
            {Array.from({ length: STAT_PLACEHOLDER_COUNT }, (_, index) => (
              <div key={index} className={cn(PULSE_CLASS, 'h-8')} />
            ))}
          </div>
        </div>
        <div className='mt-4 @xl:max-w-xs'>{action}</div>
      </article>

      {loadError && (
        <div
          role='alert'
          className='mt-4 flex flex-col items-center gap-2 lg:items-start'
        >
          <p className='text-xs font-bold text-red-500'>{loadError}</p>
          <button
            type='button'
            onClick={onRetry}
            className='min-h-11 rounded-xl bg-white/6 px-5 text-sm font-black hover:bg-white/10 active:scale-95 transition-all'
          >
            {TRY_AGAIN_LABEL}
          </button>
        </div>
      )}
    </section>
  </>
);

export default ProfileSkeleton;
