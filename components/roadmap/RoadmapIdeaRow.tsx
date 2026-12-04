'use client';

import { motion } from 'framer-motion';

import UpvoteBox from '@/components/ui/UpvoteBox';
import type { TRoadmapSuggestion } from '@/lib/roadmap';
import { getUpvoteLabel, VOTES_LABEL } from '@/lib/copy/roadmap-copy';
import type { TRoadmapNotice } from '@/lib/copy/roadmap-messages';
import { IDEA_ROW_HIDDEN, IDEA_ROW_SHOWN, IDEA_ROW_VIEWPORT } from '@/lib/motion/roadmap-motion';
import {
  IDEA_CODE_CLASS,
  IDEA_INDEX_CLASS,
  IDEA_META_CLASS,
  IDEA_NOTICE_CLASS,
  IDEA_ROW_CLASS,
  IDEA_STATUS_CLASS,
  IDEA_TITLE_CLASS,
  VOTE_BUTTON_CLASS,
  VOTE_PENDING_CLASS,
} from '@/lib/styles/roadmap-styles';
import { formatIdeaIndex } from '@/lib/roadmap-votes';
import { RANK_ROW_BODY_CLASS, getRankRowClass } from '@/lib/styles/ui-block-styles';
import { cn } from '@/lib/utils';

import RoadmapNotice from './RoadmapNotice';

type TRoadmapIdeaRowProps = {
  idea: TRoadmapSuggestion;
  index: number;
  hasVoted: boolean;
  isVotePending: boolean;
  notice: TRoadmapNotice | null;
  onVote: (id: string) => void;
};

const RoadmapIdeaRow = ({
  idea,
  index,
  hasVoted,
  isVotePending,
  notice,
  onVote,
}: TRoadmapIdeaRowProps) => (
  <motion.li
    initial={IDEA_ROW_HIDDEN}
    whileInView={IDEA_ROW_SHOWN}
    viewport={IDEA_ROW_VIEWPORT}
    className={IDEA_ROW_CLASS}
  >
    <div className={getRankRowClass(false)}>
      <span className={IDEA_INDEX_CLASS}>{formatIdeaIndex(index)}</span>
      <div className={RANK_ROW_BODY_CLASS}>
        <h2 className={IDEA_TITLE_CLASS}>{idea.title}</h2>
        <div className={IDEA_META_CLASS}>
          <span className={IDEA_STATUS_CLASS}>{idea.status}</span>
          <span className={IDEA_CODE_CLASS}>{idea.code}</span>
          <span className='sr-only'>
            {idea.voteCount} {VOTES_LABEL}
          </span>
        </div>
      </div>
      <button
        type='button'
        onClick={() => onVote(idea.id)}
        disabled={hasVoted || isVotePending}
        aria-pressed={hasVoted}
        aria-busy={isVotePending}
        aria-label={getUpvoteLabel(idea.title)}
        className={cn(VOTE_BUTTON_CLASS, isVotePending && VOTE_PENDING_CLASS)}
      >
        <UpvoteBox count={String(idea.voteCount)} isActive={hasVoted} />
      </button>
    </div>
    <RoadmapNotice notice={notice} className={IDEA_NOTICE_CLASS} />
  </motion.li>
);

export default RoadmapIdeaRow;
