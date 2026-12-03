import Link from 'next/link';

const HOME_PATH = '/';
const NOT_WRAPPED_LABEL = 'Not wrapped yet';
const WRAP_YOUR_OWN_LABEL = 'Wrap your own year →';

const PublicProfileNotFound = () => (
  <main className='flex min-h-dvh flex-col items-center justify-center gap-6 bg-black px-[18px] text-center text-white'>
    <h1 className='text-3xl font-black italic tracking-tighter'>
      {NOT_WRAPPED_LABEL}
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
