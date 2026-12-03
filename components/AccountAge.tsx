import React from 'react';
import { Calendar, Award } from 'lucide-react';

import Card from '@/components/ui/Card';
import {
  HIGHLIGHT_CLASS,
  PAGE_MUTED_TEXT_CLASS,
  SLIDE_KICKER_CLASS,
  SLIDE_TITLE_CLASS,
  SOLID_PILL_CLASS,
} from '@/lib/story-styles';
import { getPersonaIconTileClass } from '@/lib/ui-block-styles';
import { cn } from '@/lib/utils';

type AccountAgeProps = {
  createdAt: string;
};

const CALENDAR_ICON_SIZE = 32;
const AWARD_ICON_SIZE = 14;

function getAccountAgeStats(createdAt: string) {
  const created = new Date(createdAt);
  const now = new Date();
  const diff = now.getTime() - created.getTime();

  const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    day: 'numeric',
  });

  return {
    years,
    totalDays: days,
    joinedDate: formatter.format(created),
    isVeteran: years >= 3,
  };
}

const AccountAge: React.FC<AccountAgeProps> = ({ createdAt }) => {
  const { years, totalDays, joinedDate, isVeteran } =
    getAccountAgeStats(createdAt);

  return (
    <div className='text-center flex flex-col items-center justify-center space-y-8'>
      <span className={getPersonaIconTileClass('lg')}>
        <Calendar size={CALENDAR_ICON_SIZE} strokeWidth={2.5} aria-hidden='true' />
      </span>

      <div className='space-y-4'>
        <div className={cn(SLIDE_KICKER_CLASS, PAGE_MUTED_TEXT_CLASS)}>
          The Beginning
        </div>

        <h2 className={cn(SLIDE_TITLE_CLASS, 'text-4xl leading-tight')}>
          {years > 0 ? (
            <>
              A <span className={HIGHLIGHT_CLASS}>{years} Year</span> <br />
              Journey
            </>
          ) : (
            <>
              <span className={HIGHLIGHT_CLASS}>{totalDays} Days</span> <br />
              of Shipping
            </>
          )}
        </h2>
      </div>

      <Card className='px-7 py-5'>
        <p
          className={cn(
            'text-[11px] font-bold uppercase tracking-widest mb-2',
            PAGE_MUTED_TEXT_CLASS
          )}
        >
          Member Since
        </p>
        <p className='text-lg font-extrabold'>{joinedDate}</p>
      </Card>

      {isVeteran && (
        <div className={cn(SOLID_PILL_CLASS, 'motion-safe:animate-pulse')}>
          <Award size={AWARD_ICON_SIZE} aria-hidden='true' /> Community Veteran
        </div>
      )}
    </div>
  );
};

export default AccountAge;
