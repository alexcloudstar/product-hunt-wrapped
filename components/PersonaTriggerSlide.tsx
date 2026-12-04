import { Fingerprint } from 'lucide-react';

import { SLIDE_KICKER_CLASS, SLIDE_TITLE_CLASS } from '@/lib/styles/story-styles';
import { getPersonaIconTileClass } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';

type TPersonaTriggerSlideProps = {
  narrative: string;
};

const TRIGGER_ICON_SIZE = 48;
const TRIGGER_KICKER_LABEL = 'One more thing...';
const TRIGGER_TITLE = 'REVEAL MY PERSONA';
const TRIGGER_PROMPT = 'Tap to analyze';
const NARRATIVE_CLASS = 'mb-12 px-4 text-sm font-medium leading-relaxed';
const PROMPT_CLASS =
  'mt-5 text-label font-bold uppercase tracking-kicker motion-safe:animate-bounce';

const PersonaTriggerSlide = ({ narrative }: TPersonaTriggerSlideProps) => (
  <div className='text-center'>
    <div className={cn(SLIDE_KICKER_CLASS, 'mb-4')}>{TRIGGER_KICKER_LABEL}</div>
    <div className={NARRATIVE_CLASS}>&quot;{narrative}&quot;</div>
    <div className='mb-8 flex justify-center'>
      <span className={getPersonaIconTileClass('lg')}>
        <Fingerprint size={TRIGGER_ICON_SIZE} aria-hidden='true' />
      </span>
    </div>
    <h2 className={cn(SLIDE_TITLE_CLASS, 'text-3xl')}>{TRIGGER_TITLE}</h2>
    <p className={PROMPT_CLASS}>{TRIGGER_PROMPT}</p>
  </div>
);

export default PersonaTriggerSlide;
