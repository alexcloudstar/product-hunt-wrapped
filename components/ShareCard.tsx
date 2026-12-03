import Image from 'next/image';
import type { Ref } from 'react';

import { FINAL_CARD_WIDTH_CLASS } from '@/lib/final-card-styles';
import { getAvatarAlt, type ShareCardModel } from '@/lib/share';
import { cn } from '@/lib/utils';

type TShareCardProps = {
  model: ShareCardModel;
  avatarUrl: string | null;
  ref?: Ref<HTMLElement>;
};

const AVATAR_SIZE = 40;
const BRAND_TOP_LINE = 'PH';
const BRAND_BOTTOM_LINE = 'WRAPPED';
const BRAND_MARK = 'P';
const SECTION_GAP_CLASS = 'mb-[clamp(0.75rem,2dvh,2rem)]';
const CARD_LABEL_BRAND = 'Product Hunt Wrapped';

const getCardLabel = (handle: string, year: number): string =>
  `${handle} ${CARD_LABEL_BRAND} ${year}`;

const ShareCard = ({ model, avatarUrl, ref }: TShareCardProps) => {
  const { handle, year, personaName, personaDesc, rows, linkLabel } = model;

  return (
    <article
      ref={ref}
      aria-label={getCardLabel(handle, year)}
      className={cn(
        FINAL_CARD_WIDTH_CLASS,
        'bg-white text-black p-[clamp(1rem,2.5dvh,2.25rem)] rounded-[3rem] shadow-2xl'
      )}
    >
      <header className={cn('flex items-center justify-between gap-3', SECTION_GAP_CLASS)}>
        <div className='flex min-w-0 items-center gap-3'>
          {avatarUrl && (
            <Image
              src={avatarUrl}
              alt={getAvatarAlt(handle)}
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              unoptimized
              loading='eager'
              crossOrigin='anonymous'
              className='size-10 shrink-0 rounded-full'
            />
          )}
          <p className='truncate text-sm font-black uppercase'>{handle}</p>
        </div>
        <p className='text-sm font-black opacity-30'>{year}</p>
      </header>

      <div className={SECTION_GAP_CLASS}>
        <h2 className='text-2xl font-black italic leading-none tracking-tight text-balance text-[#FF6154]'>
          {personaName}
        </h2>
        <p className='mt-2 text-xs font-bold opacity-50'>{personaDesc}</p>
      </div>

      <dl className={cn('space-y-2', SECTION_GAP_CLASS)}>
        {rows.map((row) => (
          <div key={row.label} className='flex items-baseline justify-between gap-3 border-b pb-1'>
            <dt className='shrink-0 text-[9px] font-bold uppercase opacity-30'>{row.label}</dt>
            <dd className='text-right text-sm font-black'>{row.value}</dd>
          </div>
        ))}
      </dl>

      <footer>
        <div className='flex items-end justify-between'>
          <p className='text-2xl font-black italic leading-none'>
            {BRAND_TOP_LINE}
            <br />
            {BRAND_BOTTOM_LINE}
          </p>
          <div
            aria-hidden='true'
            className='size-10 bg-[#FF6154] rounded-xl flex items-center justify-center text-white font-black shadow-lg'
          >
            {BRAND_MARK}
          </div>
        </div>
        <p className='mt-2 truncate text-[10px] font-bold opacity-40'>{linkLabel}</p>
      </footer>
    </article>
  );
};

export default ShareCard;
