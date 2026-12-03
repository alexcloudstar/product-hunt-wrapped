import Image from 'next/image';
import Link from 'next/link';

import { toHandle, type CompareSide, type CompareStatRow } from '@/lib/compare';
import type { Persona } from '@/lib/personas';
import { AVATAR_SIZE } from '@/lib/profile-ui';
import { getPublicProfilePath } from '@/lib/profile-view';
import { TEXT_LINK_CLASS } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

type TCompareMakerCardProps = {
  side: CompareSide;
  username: string;
  avatarUrl: string | null;
  persona: Persona;
  rows: CompareStatRow[];
};

const AHEAD_LABEL = ' (ahead)';
const getPageLinkLabel = (handle: string): string => `See ${handle}'s page`;
const STAT_LABEL_CLASS =
  'text-[8px] font-extrabold uppercase tracking-[0.15em] text-white/50';

const CompareMakerCard = ({
  side,
  username,
  avatarUrl,
  persona,
  rows,
}: TCompareMakerCardProps) => {
  const handle = toHandle(username);

  return (
    <article className='flex flex-col rounded-[22px] border border-white/8 bg-white/4 p-6'>
      <div className='flex items-center gap-4'>
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=''
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            unoptimized
            className='size-12 shrink-0 rounded-full lg:size-14'
          />
        ) : (
          <div className='size-12 shrink-0 rounded-full bg-white/10 lg:size-14' />
        )}
        <h2 className='min-w-0 truncate text-lg font-black lg:text-[22px]'>{handle}</h2>
      </div>

      <div className='mt-5'>
        <p className='text-xs font-extrabold italic text-ph'>{persona.name}</p>
        <p className='mt-1.5 text-xs text-white/50'>{persona.desc}</p>
      </div>

      <dl className='my-6 grid grid-cols-2 gap-x-3 gap-y-5'>
        {rows.map(row => {
          const isWinner = row.winner === side;
          return (
            <div key={row.label} className='flex min-w-0 flex-col-reverse'>
              <dt className={STAT_LABEL_CLASS}>{row.label}</dt>
              <dd
                className={cn(
                  'break-words text-2xl font-black tracking-tight',
                  isWinner && 'text-ph'
                )}
              >
                {row.values[side]}
                {isWinner && <span className='sr-only'>{AHEAD_LABEL}</span>}
              </dd>
            </div>
          );
        })}
      </dl>

      <Link
        href={getPublicProfilePath(username)}
        className={cn(TEXT_LINK_CLASS, 'mt-auto self-start')}
      >
        {getPageLinkLabel(handle)}
      </Link>
    </article>
  );
};

export default CompareMakerCard;
