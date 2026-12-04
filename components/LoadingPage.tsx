import type { ReactNode } from 'react';

import { LOADING_LABEL } from '@/lib/styles/loading-skeleton';
import { PROFILE_PAGE_CLASS } from '@/lib/styles/profile-styles';

type TLoadingPageProps = {
  children: ReactNode;
};

const LoadingPage = ({ children }: TLoadingPageProps) => (
  <main className={PROFILE_PAGE_CLASS} aria-busy='true'>
    <p role='status' className='sr-only'>
      {LOADING_LABEL}
    </p>
    {children}
  </main>
);

export default LoadingPage;
