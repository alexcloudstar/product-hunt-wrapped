import type { Metadata } from 'next';
import Link from 'next/link';

import {
  HOME_PATH,
  NOT_WRAPPED_TITLE,
  WRAP_YOUR_OWN_LABEL,
} from '@/lib/profile-copy';

export const metadata: Metadata = { title: NOT_WRAPPED_TITLE };

const PublicProfileNotFound = () => (
  <main className='flex min-h-dvh flex-col items-center justify-center gap-6 bg-black px-[18px] text-center text-white'>
    <h1 className='text-3xl font-black italic tracking-tighter'>
      {NOT_WRAPPED_TITLE}
    </h1>
    <Link
      href={HOME_PATH}
      className='min-h-11 inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-black text-black transition-all active:scale-95'
    >
      {WRAP_YOUR_OWN_LABEL}
    </Link>
  </main>
);

export default PublicProfileNotFound;
