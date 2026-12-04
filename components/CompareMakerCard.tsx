import Image from 'next/image';
import Link from 'next/link';

import PersonaChip from '@/components/ui/PersonaChip';
import { toHandle, type CompareSide, type CompareStatRow } from '@/lib/compare';
import { getPersonaDataProps } from '@/lib/persona-theme';
import type { Persona } from '@/lib/personas';
import {
  AVATAR_IMAGE_CLASS,
  AVATAR_PLACEHOLDER_CLASS,
  PERSONA_RING_CLASS,
  SECONDARY_TEXT_CLASS,
  STAT_CAPTION_CLASS,
} from '@/lib/profile-styles';
import { AVATAR_SIZE } from '@/lib/profile-ui';
import { getPublicProfilePath } from '@/lib/profile-view';
import { CARD_CLASS, STAT_BOX_CLASS } from '@/lib/ui-block-styles';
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

const CompareMakerCard = ({
  side,
  username,
  avatarUrl,
  persona,
  rows,
}: TCompareMakerCardProps) => {
  const handle = toHandle(username);

  return (
    <article
      className={cn(CARD_CLASS, 'flex flex-col p-6')}
      {...getPersonaDataProps(persona.key)}
    >
      <div className='flex items-center gap-4'>
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=''
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            unoptimized
            className={cn(AVATAR_IMAGE_CLASS, 'size-12 lg:size-14')}
          />
        ) : (
          <div className={cn(AVATAR_PLACEHOLDER_CLASS, 'size-12 lg:size-14')} />
        )}
        <h2 className='min-w-0 truncate text-lg font-black lg:text-heading'>{handle}</h2>
      </div>

      <div className='mt-5'>
        <PersonaChip persona={persona.key} label={persona.name} />
        <p className={cn('mt-2 text-xs', SECONDARY_TEXT_CLASS)}>{persona.desc}</p>
      </div>

      <dl className='my-6 grid grid-cols-2 gap-2'>
        {rows.map(row => {
          const isWinner = row.winner === side;
          return (
            <div
              key={row.label}
              className={cn(
                STAT_BOX_CLASS,
                'flex flex-col-reverse',
                isWinner && PERSONA_RING_CLASS
              )}
            >
              <dt className={STAT_CAPTION_CLASS}>{row.label}</dt>
              <dd className='break-words text-2xl font-black tracking-tight'>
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
