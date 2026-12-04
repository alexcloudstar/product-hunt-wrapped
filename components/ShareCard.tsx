import Image from 'next/image';
import type { Ref } from 'react';

import Card from '@/components/ui/Card';
import PersonaChip from '@/components/ui/PersonaChip';
import StatGrid from '@/components/ui/StatGrid';
import WrappedMark from '@/components/ui/WrappedMark';
import {
  SHARE_CARD_BODY_CLASS,
  SHARE_CARD_FOOTER_CLASS,
  SHARE_CARD_FRAME_CLASS,
  SHARE_CARD_LINK_CLASS,
  SHARE_CARD_MUTED_CLASS,
} from '@/lib/final-card-styles';
import { getPersonaDataProps } from '@/lib/persona-theme';
import type { PersonaKey } from '@/lib/personas';
import { AVATAR_PLACEHOLDER_CLASS } from '@/lib/profile-styles';
import { getAvatarAlt, type ShareCardModel } from '@/lib/share';
import { cn } from '@/lib/utils';

type TShareCardProps = {
  model: ShareCardModel;
  name: string;
  persona: PersonaKey;
  avatarUrl: string | null;
  ref?: Ref<HTMLElement>;
};

const AVATAR_SIZE = 44;
const AVATAR_CLASS = 'size-11 shrink-0 rounded-full object-cover';
const HANDLE_SEPARATOR = '·';
const CARD_LABEL_BRAND = 'Product Hunt Wrapped';

const getCardLabel = (handle: string, year: number): string =>
  `${handle} ${CARD_LABEL_BRAND} ${year}`;

const ShareCard = ({ model, name, persona, avatarUrl, ref }: TShareCardProps) => {
  const { handle, year, personaName, personaDesc, rows, linkLabel } = model;
  const displayName = name || handle;

  return (
    <article
      ref={ref}
      aria-label={getCardLabel(handle, year)}
      className={SHARE_CARD_FRAME_CLASS}
      {...getPersonaDataProps(persona)}
    >
      <Card className={SHARE_CARD_BODY_CLASS}>
        <header className='flex min-w-0 items-center gap-3'>
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={getAvatarAlt(handle)}
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              unoptimized
              loading='eager'
              crossOrigin='anonymous'
              className={AVATAR_CLASS}
            />
          ) : (
            <div aria-hidden='true' className={cn(AVATAR_CLASS, AVATAR_PLACEHOLDER_CLASS)} />
          )}
          <div className='min-w-0'>
            <p className='truncate text-sm font-extrabold'>{displayName}</p>
            <p className={cn('truncate', SHARE_CARD_MUTED_CLASS)}>
              {handle} <span aria-hidden='true'>{HANDLE_SEPARATOR}</span> {year}
            </p>
          </div>
        </header>

        <div>
          <h2>
            <PersonaChip persona={persona} label={personaName} />
          </h2>
          <p className={cn('mt-2 text-balance', SHARE_CARD_MUTED_CLASS)}>{personaDesc}</p>
        </div>

        <StatGrid stats={rows} />

        <footer className={SHARE_CARD_FOOTER_CLASS}>
          <WrappedMark year={year} />
          <p className={SHARE_CARD_LINK_CLASS}>{linkLabel}</p>
        </footer>
      </Card>
    </article>
  );
};

export default ShareCard;
