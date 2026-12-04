import type { Ref } from 'react';

import Avatar from '@/components/ui/Avatar';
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
} from '@/lib/styles/final-card-styles';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import type { TPersonaKey } from '@/lib/personas';
import { getAvatarAlt, type TShareCardModel } from '@/lib/share';
import { cn } from '@/lib/utils';

type TShareCardProps = {
  model: TShareCardModel;
  name: string;
  persona: TPersonaKey;
  avatarUrl: string | null;
  ref?: Ref<HTMLElement>;
};

const HANDLE_SEPARATOR = '·';
const CARD_LABEL_BRAND = 'Product Hunt Wrapped';
const HEADER_CLASS = 'flex min-w-0 items-center gap-3';
const IDENTITY_CLASS = 'min-w-0';
const NAME_CLASS = 'truncate text-sm font-extrabold';
const HANDLE_CLASS = cn('truncate', SHARE_CARD_MUTED_CLASS);
const PERSONA_DESC_CLASS = cn('mt-2 text-balance', SHARE_CARD_MUTED_CLASS);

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
        <header className={HEADER_CLASS}>
          <Avatar src={avatarUrl} size='md' alt={getAvatarAlt(handle)} isEager isCrossOrigin />
          <div className={IDENTITY_CLASS}>
            <p className={NAME_CLASS}>{displayName}</p>
            <p className={HANDLE_CLASS}>
              {handle} <span aria-hidden='true'>{HANDLE_SEPARATOR}</span> {year}
            </p>
          </div>
        </header>

        <div>
          <h2>
            <PersonaChip persona={persona} label={personaName} />
          </h2>
          <p className={PERSONA_DESC_CLASS}>{personaDesc}</p>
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
