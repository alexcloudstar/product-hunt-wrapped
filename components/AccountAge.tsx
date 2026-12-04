import { Award, Calendar } from 'lucide-react';

import Card from '@/components/ui/Card';
import StatGrid from '@/components/ui/StatGrid';
import { getAccountAge, getAccountAgeHighlight } from '@/lib/account-age';
import {
  HIGHLIGHT_CLASS,
  PAGE_KICKER_CLASS,
  SLIDE_GAP_CLASS,
  SLIDE_SPACER_CLASS,
  SLIDE_TITLE_CLASS,
  SOLID_PILL_CLASS,
} from '@/lib/styles/story-styles';
import { PERSONA_ICON_SIZE_CLASS, getPersonaIconTileClass } from '@/lib/styles/ui-block-styles';
import { ICON_SIZE_PX } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

type TAccountAgeProps = {
  createdAt: string;
};

const KICKER_LABEL = 'The Beginning';
const MEMBER_SINCE_LABEL = 'Member Since';
const VETERAN_LABEL = 'Community Veteran';

const ICON_ROW_CLASS = cn(SLIDE_SPACER_CLASS, 'flex justify-center');
const KICKER_CLASS = cn(PAGE_KICKER_CLASS, SLIDE_GAP_CLASS);
const TITLE_CLASS = cn(SLIDE_TITLE_CLASS, 'text-4xl leading-tight');
const MEMBER_CARD_CLASS = 'mt-slide-section p-card-pad text-left';
const VETERAN_ROW_CLASS = 'mt-slide-gap flex justify-center';

const AccountAge = ({ createdAt }: TAccountAgeProps) => {
  const age = getAccountAge(createdAt);
  const { lead, highlight, rest } = getAccountAgeHighlight(age);

  return (
    <div className='text-center'>
      <div className={ICON_ROW_CLASS}>
        <span className={getPersonaIconTileClass('sm')}>
          <Calendar className={PERSONA_ICON_SIZE_CLASS.sm} aria-hidden='true' />
        </span>
      </div>
      <div className={KICKER_CLASS}>{KICKER_LABEL}</div>
      <h2 className={TITLE_CLASS}>
        {lead && `${lead} `}
        <span className={HIGHLIGHT_CLASS}>{highlight}</span> <br />
        {rest}
      </h2>

      <Card className={MEMBER_CARD_CLASS}>
        <StatGrid stats={[{ label: MEMBER_SINCE_LABEL, value: age.joinedDate }]} />
      </Card>

      {age.isVeteran && (
        <div className={VETERAN_ROW_CLASS}>
          <span className={SOLID_PILL_CLASS}>
            <Award size={ICON_SIZE_PX.sm} aria-hidden='true' />
            {VETERAN_LABEL}
          </span>
        </div>
      )}
    </div>
  );
};

export default AccountAge;
