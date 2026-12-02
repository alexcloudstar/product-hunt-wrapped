import { Fragment } from 'react';

import { ANNOUNCEMENT_LINKS, ANNOUNCEMENT_TEXT } from '@/lib/announcement';

const LINK_CLASS =
  'text-white underline underline-offset-2 decoration-white/30 hover:text-[#FF6154] hover:decoration-[#FF6154] transition-colors';

const AnnouncementBar = () => {
  return (
    <aside className='fixed top-0 inset-x-0 z-[90] bg-black/80 backdrop-blur-md border-b border-white/10 px-4 py-1.5'>
      <p className='flex flex-wrap items-center justify-center gap-x-2 text-center text-[11px] font-bold text-white/60'>
        <span className='w-1.5 h-1.5 rounded-full bg-[#FF6154]' />
        <span>{ANNOUNCEMENT_TEXT}</span>
        {ANNOUNCEMENT_LINKS.map(({ label, href }, index) => (
          <Fragment key={href}>
            {index > 0 && <span className='text-white/30'>·</span>}
            <a
              href={href}
              target='_blank'
              rel='noopener noreferrer'
              className={LINK_CLASS}
            >
              {label}
            </a>
          </Fragment>
        ))}
      </p>
    </aside>
  );
};

export default AnnouncementBar;
