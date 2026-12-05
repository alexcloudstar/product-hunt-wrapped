import Link from 'next/link';
import type { ReactNode } from 'react';

import LabelWithArrow from '@/components/ui/LabelWithArrow';
import WrappedMark from '@/components/ui/WrappedMark';
import { PROFILE_PAGE_CLASS } from '@/lib/styles/profile-styles';
import { HOME_PATH, MAIN_ACTION_WIDTH_CLASS, WRAP_YOUR_OWN_LABEL } from '@/lib/styles/profile-ui';
import { getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';
import { WRAP_YEAR } from '@/lib/year';

type TCompareShellProps = {
  heading: string;
  children: ReactNode;
};

const CompareShell = ({ heading, children }: TCompareShellProps) => (
  <main className={PROFILE_PAGE_CLASS}>
    <div className='mx-auto flex w-full max-w-md flex-col gap-6 sm:max-w-2xl lg:max-w-4xl lg:gap-8'>
      <header className='flex flex-col gap-5'>
        <WrappedMark year={WRAP_YEAR} href={HOME_PATH} />
        <h1 className='break-words text-3xl font-black italic leading-none tracking-tighter lg:text-5xl'>
          {heading}
        </h1>
      </header>

      {children}

      <Link
        href={HOME_PATH}
        className={cn(getButtonClass('primary'), MAIN_ACTION_WIDTH_CLASS, 'lg:self-start')}
      >
        <LabelWithArrow label={WRAP_YOUR_OWN_LABEL} />
      </Link>
    </div>
  </main>
);

export default CompareShell;
