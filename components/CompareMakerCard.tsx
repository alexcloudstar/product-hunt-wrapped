import Link from 'next/link';

import Avatar from '@/components/ui/Avatar';
import PersonaChip from '@/components/ui/PersonaChip';
import { toHandle, type TCompareSide, type TCompareStatRow } from '@/lib/compare';
import { getPersonaDataProps } from '@/lib/styles/persona-theme';
import type { TPersona } from '@/lib/personas';
import { PERSONA_RING_CLASS } from '@/lib/styles/profile-styles';
import { getPublicProfilePath } from '@/lib/profile-view';
import { CARD_CLASS, STAT_BOX_CLASS, STAT_CAPTION_CLASS } from '@/lib/styles/ui-block-styles';
import { TEXT_LINK_CLASS } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TCompareMakerCardProps = {
  side: TCompareSide;
  username: string;
  avatarUrl: string | null;
  persona: TPersona;
  rows: TCompareStatRow[];
};

const AHEAD_LABEL = ' (ahead)';
const CARD_LAYOUT_CLASS = 'flex flex-col p-6';
const HEADER_CLASS = 'flex items-center gap-4';
const HANDLE_CLASS = 'min-w-0 truncate text-lg font-black lg:text-heading';
const PERSONA_BLOCK_CLASS = 'mt-5';
const PERSONA_DESC_CLASS = 'mt-2 text-xs text-persona-muted';
const STATS_CLASS = 'my-6 grid grid-cols-2 gap-2';
const STAT_ITEM_CLASS = cn(STAT_BOX_CLASS, 'flex flex-col-reverse');
const STAT_VALUE_CLASS = 'break-words text-2xl font-black tracking-tight';
const SCREEN_READER_ONLY_CLASS = 'sr-only';
const PAGE_LINK_CLASS = cn(TEXT_LINK_CLASS, 'mt-auto self-start');
const getPageLinkLabel = (handle: string): string => `See ${handle}'s page`;

const CompareMakerCard = ({ side, username, avatarUrl, persona, rows }: TCompareMakerCardProps) => {
  const handle = toHandle(username);

  return (
    <article className={cn(CARD_CLASS, CARD_LAYOUT_CLASS)} {...getPersonaDataProps(persona.key)}>
      <div className={HEADER_CLASS}>
        <Avatar src={avatarUrl} size='lg' />
        <h2 className={HANDLE_CLASS}>{handle}</h2>
      </div>

      <div className={PERSONA_BLOCK_CLASS}>
        <PersonaChip persona={persona.key} label={persona.name} />
        <p className={PERSONA_DESC_CLASS}>{persona.desc}</p>
      </div>

      <dl className={STATS_CLASS}>
        {rows.map(row => {
          const isWinner = row.winner === side;
          return (
            <div key={row.label} className={cn(STAT_ITEM_CLASS, isWinner && PERSONA_RING_CLASS)}>
              <dt className={STAT_CAPTION_CLASS}>{row.label}</dt>
              <dd className={STAT_VALUE_CLASS}>
                {row.values[side]}
                {isWinner && <span className={SCREEN_READER_ONLY_CLASS}>{AHEAD_LABEL}</span>}
              </dd>
            </div>
          );
        })}
      </dl>

      <Link href={getPublicProfilePath(username)} className={PAGE_LINK_CLASS}>
        {getPageLinkLabel(handle)}
      </Link>
    </article>
  );
};

export default CompareMakerCard;
