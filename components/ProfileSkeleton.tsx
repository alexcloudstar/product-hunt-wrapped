import type { ReactNode } from 'react';

import AccountActions from '@/components/AccountActions';
import { ERROR_TEXT_CLASS, PERSONA_RING_CLASS } from '@/lib/profile-styles';
import {
  PROFILE_LINKS_CLASS,
  PROFILE_SIDEBAR_CLASS,
  STAT_GRID_CLASS,
} from '@/lib/profile-ui';
import { CARD_CLASS } from '@/lib/ui-block-styles';
import { getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TProfileSkeletonProps = {
  year: number;
  loginPath: string;
  action: ReactNode;
  loadError: string | null;
  onRetry: () => void;
};

const TRY_AGAIN_LABEL = 'Try again';
const STAT_PLACEHOLDER_COUNT = 3;
const PULSE_CLASS = 'animate-pulse rounded-md bg-persona-ink/10';

const ProfileSkeleton = ({
  year,
  loginPath,
  action,
  loadError,
  onRetry,
}: TProfileSkeletonProps) => (
  <>
    <div className={PROFILE_SIDEBAR_CLASS}>
      <header
        aria-hidden='true'
        className='order-1 flex items-center gap-4 lg:order-none lg:flex-col lg:items-start lg:gap-4'
      >
        <div
          className={cn(PULSE_CLASS, 'size-12 shrink-0 rounded-full lg:size-16')}
        />
        <div className='flex min-w-0 flex-1 flex-col gap-2.5 lg:w-full'>
          <div className={cn(PULSE_CLASS, 'h-4 w-32 lg:h-6 lg:w-40')} />
          <div className={cn(PULSE_CLASS, 'h-3 w-20')} />
          <div className={cn(PULSE_CLASS, 'h-3 w-full max-w-48 lg:mt-4')} />
        </div>
      </header>

      <div className={cn(PROFILE_LINKS_CLASS, 'order-3 lg:order-none')}>
        <AccountActions
          loginPath={loginPath}
          canRemoveStats={false}
          className='lg:items-start'
        />
      </div>
    </div>

    <section className='order-2 lg:order-none' aria-busy={loadError === null}>
      <article className={cn(CARD_CLASS, PERSONA_RING_CLASS, '@container p-6')}>
        <h2 className='text-4xl font-black italic tracking-tighter leading-none @xl:text-5xl'>
          {year}
        </h2>
        <div aria-hidden='true'>
          <div className={cn(PULSE_CLASS, 'mt-6 h-14 w-24')} />
          <div className={cn(PULSE_CLASS, 'mt-2.5 h-2 w-20')} />
          <div className={STAT_GRID_CLASS}>
            {Array.from({ length: STAT_PLACEHOLDER_COUNT }, (_, index) => (
              <div key={index} className={cn(PULSE_CLASS, 'h-8 @xl:w-16')} />
            ))}
          </div>
        </div>
        <div className='mt-5'>{action}</div>
      </article>

      {loadError && (
        <div
          role='alert'
          className='mt-5 flex flex-col items-center gap-3 lg:items-start'
        >
          <p className={ERROR_TEXT_CLASS}>{loadError}</p>
          <button
            type='button'
            onClick={onRetry}
            className={getButtonClass('secondary')}
          >
            {TRY_AGAIN_LABEL}
          </button>
        </div>
      )}
    </section>
  </>
);

export default ProfileSkeleton;
