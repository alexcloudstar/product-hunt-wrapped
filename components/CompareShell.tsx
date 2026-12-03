import Link from 'next/link';
import type { ReactNode } from 'react';

import { HOME_PATH, MAIN_ACTION_WIDTH_CLASS, WRAP_YOUR_OWN_LABEL } from '@/lib/profile-ui';
import { getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TCompareShellProps = {
  heading: string;
  children: ReactNode;
};

const BRAND_LABEL = 'PH WRAPPED';
const BRAND_MARK = '.';

const CompareShell = ({ heading, children }: TCompareShellProps) => (
  <main className='min-h-dvh select-text bg-black px-5 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-white lg:px-10 lg:py-9'>
    <div className='mx-auto flex w-full max-w-md flex-col gap-6 sm:max-w-2xl lg:max-w-4xl lg:gap-8'>
      <header className='flex flex-col gap-5'>
        <p className='text-xs font-black italic tracking-tight'>
          {BRAND_LABEL}
          <span className='text-ph'>{BRAND_MARK}</span>
        </p>
        <h1 className='break-words text-3xl font-black italic leading-none tracking-tighter lg:text-5xl'>
          {heading}
        </h1>
      </header>

      {children}

      <Link
        href={HOME_PATH}
        className={cn(getButtonClass('primary'), MAIN_ACTION_WIDTH_CLASS, 'lg:self-start')}
      >
        {WRAP_YOUR_OWN_LABEL}
      </Link>
    </div>
  </main>
);

export default CompareShell;
