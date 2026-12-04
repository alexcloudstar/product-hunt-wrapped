import { Tag } from 'lucide-react';

import type { TNicheCopy } from '@/lib/launch-topics';
import {
  HIGHLIGHT_CLASS,
  PAGE_KICKER_CLASS,
  SLIDE_GAP_CLASS,
  SLIDE_SPACER_CLASS,
  SLIDE_TITLE_CLASS,
} from '@/lib/styles/story-styles';
import { PERSONA_ICON_SIZE_CLASS, getPersonaIconTileClass } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';

type TYourNicheProps = {
  copy: TNicheCopy;
};

const KICKER_LABEL = 'Your niche';

const YourNiche = ({ copy }: TYourNicheProps) => (
  <div className='text-center'>
    <div className={cn(SLIDE_SPACER_CLASS, 'flex justify-center')}>
      <span className={getPersonaIconTileClass('sm')}>
        <Tag className={PERSONA_ICON_SIZE_CLASS.sm} aria-hidden />
      </span>
    </div>
    <div className={cn(PAGE_KICKER_CLASS, SLIDE_GAP_CLASS)}>{KICKER_LABEL}</div>
    <p className='text-sm font-bold text-persona-muted'>{copy.lead}</p>
    <h2 className={cn(SLIDE_TITLE_CLASS, 'mt-4 text-4xl leading-tight')}>
      <span className={HIGHLIGHT_CLASS}>{copy.topic}</span>
    </h2>
    <p className='mt-5 text-sm font-bold text-persona-muted'>{copy.sub}</p>
  </div>
);

export default YourNiche;
