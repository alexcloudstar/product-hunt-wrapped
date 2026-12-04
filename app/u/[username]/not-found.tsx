import Link from 'next/link';

import LabelWithArrow from '@/components/ui/LabelWithArrow';
import {
  HOME_PATH,
  NOT_WRAPPED_TITLE,
  WRAP_YOUR_OWN_LABEL,
} from '@/lib/profile-ui';
import { getButtonClass } from '@/lib/ui-styles';

const PublicProfileNotFound = () => (
  <main className='flex min-h-dvh flex-col items-center justify-center gap-6 bg-persona-tint px-4.5 text-center text-persona-ink'>
    <h1 className='text-3xl font-black italic tracking-tighter'>
      {NOT_WRAPPED_TITLE}
    </h1>
    <Link href={HOME_PATH} className={getButtonClass('primary')}>
      <LabelWithArrow label={WRAP_YOUR_OWN_LABEL} />
    </Link>
  </main>
);

export default PublicProfileNotFound;
