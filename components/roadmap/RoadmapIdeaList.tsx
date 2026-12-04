'use client';

import type { TRoadmapSuggestion } from '@/lib/roadmap';
import { IDEA_LIST_CLASS } from '@/lib/styles/roadmap-styles';
import { useRoadmapVotes } from '@/hooks/useRoadmapVotes';

import RoadmapIdeaRow from './RoadmapIdeaRow';

type TRoadmapIdeaListProps = {
  ideas: TRoadmapSuggestion[];
};

const RoadmapIdeaList = ({ ideas }: TRoadmapIdeaListProps) => {
  const { votedIds, pendingVoteId, getNoticeFor, handleVote } = useRoadmapVotes();

  return (
    <section>
      <ol className={IDEA_LIST_CLASS}>
        {ideas.map((idea, index) => (
          <RoadmapIdeaRow
            key={idea.id}
            idea={idea}
            index={index}
            hasVoted={votedIds.includes(idea.id)}
            isVotePending={pendingVoteId === idea.id}
            notice={getNoticeFor(idea.id)}
            onVote={handleVote}
          />
        ))}
      </ol>
    </section>
  );
};

export default RoadmapIdeaList;
